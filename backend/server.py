import logging
from pathlib import Path

from dotenv import load_dotenv

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / ".env")

from fastapi import FastAPI, APIRouter, HTTPException, Depends
from starlette.middleware.cors import CORSMiddleware
import os

from database import users_col, programs_col, ensure_indexes
from models import (
    RegisterRequest,
    LoginRequest,
    AuthResponse,
    RunRequest,
    RunResponse,
    ProgramCreate,
    ProgramUpdate,
    now_iso,
    gen_id,
    gen_share_id,
)
from auth import (
    hash_password,
    verify_password,
    create_token,
    public_user,
    get_current_user,
)
from interpreter import generate_code
from sandbox import run_code
from examples import EXAMPLES

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
)
logger = logging.getLogger("flint")

app = FastAPI(title="Flint API")
api = APIRouter(prefix="/api")

DEMO_EMAIL = "demo@flint.dev"
DEMO_PASSWORD = "flintdemo123"


# --------------------------------------------------------------------------
# Serialization helpers
# --------------------------------------------------------------------------
def program_public(doc: dict, include_owner: bool = False) -> dict:
    out = {
        "id": doc["id"],
        "title": doc.get("title", "Untitled program"),
        "english_source": doc.get("english_source", ""),
        "language": doc.get("language", "python"),
        "last_code": doc.get("last_code", ""),
        "last_output": doc.get("last_output", ""),
        "last_stderr": doc.get("last_stderr", ""),
        "last_success": doc.get("last_success"),
        "is_public": doc.get("is_public", False),
        "share_id": doc.get("share_id"),
        "created_at": doc.get("created_at"),
        "updated_at": doc.get("updated_at"),
    }
    if include_owner:
        out["owner_id"] = doc.get("owner_id")
    return out


# --------------------------------------------------------------------------
# Health
# --------------------------------------------------------------------------
@api.get("/")
async def root():
    return {"message": "Flint API online", "language": "Flint"}


# --------------------------------------------------------------------------
# Auth
# --------------------------------------------------------------------------
@api.post("/auth/register", response_model=AuthResponse)
async def register(payload: RegisterRequest):
    email = payload.email.lower().strip()
    existing = await users_col.find_one({"email": email})
    if existing:
        raise HTTPException(status_code=409, detail="An account with this email already exists")

    user = {
        "id": gen_id(),
        "email": email,
        "password_hash": hash_password(payload.password),
        "plan": "free",
        "pro_since": None,
        "created_at": now_iso(),
    }
    await users_col.insert_one(user)
    token = create_token(user["id"])
    return {"token": token, "user": public_user(user)}


@api.post("/auth/login", response_model=AuthResponse)
async def login(payload: LoginRequest):
    email = payload.email.lower().strip()
    user = await users_col.find_one({"email": email})
    if not user or not verify_password(payload.password, user.get("password_hash", "")):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    token = create_token(user["id"])
    return {"token": token, "user": public_user(user)}


@api.get("/auth/me")
async def me(current=Depends(get_current_user)):
    return public_user(current)


# --------------------------------------------------------------------------
# Interpreter — the core workflow
# --------------------------------------------------------------------------
@api.post("/run", response_model=RunResponse)
async def run_flint(payload: RunRequest, current=Depends(get_current_user)):
    import time as _t

    instruction = payload.instruction.strip()
    if not instruction:
        raise HTTPException(status_code=400, detail="Please enter an instruction to run")

    language = (payload.language or "python").lower()
    if language not in ("python", "javascript", "web"):
        language = "python"

    start = _t.time()
    try:
        code = await generate_code(instruction, language)
    except Exception as e:  # noqa: BLE001
        logger.exception("Code generation failed")
        raise HTTPException(status_code=502, detail=f"The Flint interpreter could not process that: {e}")
    gen_ms = int((_t.time() - start) * 1000)

    if not code.strip():
        return {
            "generated_code": "",
            "stdout": "",
            "stderr": "The interpreter did not produce any runnable code. Try rephrasing your instruction.",
            "success": False,
            "execution_time_ms": gen_ms,
            "truncated": False,
            "language": language,
            "preview_html": "",
        }

    # Web mode: the generated HTML *is* the runnable app; it is rendered
    # client-side in a sandboxed iframe, so no server-side execution needed.
    if language == "web":
        return {
            "generated_code": code,
            "stdout": "App rendered in the Preview tab.",
            "stderr": "",
            "success": True,
            "execution_time_ms": gen_ms,
            "truncated": False,
            "language": "web",
            "preview_html": code,
        }

    result = run_code(code, language)
    return {
        "generated_code": code,
        "stdout": result["stdout"],
        "stderr": result["stderr"],
        "success": result["success"],
        "execution_time_ms": result["execution_time_ms"],
        "truncated": result["truncated"],
        "language": language,
        "preview_html": "",
    }


# --------------------------------------------------------------------------
# Examples
# --------------------------------------------------------------------------
@api.get("/examples")
async def get_examples():
    return EXAMPLES


# --------------------------------------------------------------------------
# Programs (per-user, persisted)
# --------------------------------------------------------------------------
@api.post("/programs")
async def create_program(payload: ProgramCreate, current=Depends(get_current_user)):
    doc = {
        "id": gen_id(),
        "owner_id": current["id"],
        "title": payload.title or "Untitled program",
        "english_source": payload.english_source or "",
        "language": (payload.language or "python").lower(),
        "last_code": payload.last_code or "",
        "last_output": payload.last_output or "",
        "last_stderr": payload.last_stderr or "",
        "last_success": payload.last_success,
        "is_public": False,
        "share_id": gen_share_id(),
        "created_at": now_iso(),
        "updated_at": now_iso(),
    }
    await programs_col.insert_one(doc)
    return program_public(doc)


@api.get("/programs")
async def list_programs(current=Depends(get_current_user)):
    docs = (
        await programs_col.find({"owner_id": current["id"]}, {"_id": 0})
        .sort("updated_at", -1)
        .to_list(500)
    )
    return [program_public(d) for d in docs]


@api.get("/programs/{program_id}")
async def get_program(program_id: str, current=Depends(get_current_user)):
    doc = await programs_col.find_one({"id": program_id, "owner_id": current["id"]}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Program not found")
    return program_public(doc)


@api.put("/programs/{program_id}")
async def update_program(program_id: str, payload: ProgramUpdate, current=Depends(get_current_user)):
    doc = await programs_col.find_one({"id": program_id, "owner_id": current["id"]})
    if not doc:
        raise HTTPException(status_code=404, detail="Program not found")

    updates = {k: v for k, v in payload.model_dump(exclude_unset=True).items() if v is not None}
    if not updates:
        return program_public(doc)
    updates["updated_at"] = now_iso()
    await programs_col.update_one({"id": program_id}, {"$set": updates})
    doc = await programs_col.find_one({"id": program_id}, {"_id": 0})
    return program_public(doc)


@api.delete("/programs/{program_id}")
async def delete_program(program_id: str, current=Depends(get_current_user)):
    res = await programs_col.delete_one({"id": program_id, "owner_id": current["id"]})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Program not found")
    return {"deleted": True, "id": program_id}


@api.post("/programs/{program_id}/share")
async def toggle_share(program_id: str, current=Depends(get_current_user)):
    doc = await programs_col.find_one({"id": program_id, "owner_id": current["id"]})
    if not doc:
        raise HTTPException(status_code=404, detail="Program not found")
    new_public = not doc.get("is_public", False)
    share_id = doc.get("share_id") or gen_share_id()
    await programs_col.update_one(
        {"id": program_id},
        {"$set": {"is_public": new_public, "share_id": share_id, "updated_at": now_iso()}},
    )
    return {"is_public": new_public, "share_id": share_id}


@api.get("/programs/shared/{share_id}")
async def get_shared_program(share_id: str):
    doc = await programs_col.find_one(
        {"share_id": share_id, "is_public": True}, {"_id": 0}
    )
    if not doc:
        raise HTTPException(status_code=404, detail="Shared program not found or is private")
    owner = await users_col.find_one({"id": doc.get("owner_id")}, {"_id": 0})
    result = program_public(doc)
    result["owner_email"] = owner.get("email") if owner else None
    return result


# --------------------------------------------------------------------------
# Billing (simulated $1/mo Pro tier — UI only, no real charge)
# --------------------------------------------------------------------------
@api.get("/billing/status")
async def billing_status(current=Depends(get_current_user)):
    return {"plan": current.get("plan", "free"), "pro_since": current.get("pro_since")}


@api.post("/billing/subscribe")
async def billing_subscribe(current=Depends(get_current_user)):
    await users_col.update_one(
        {"id": current["id"]},
        {"$set": {"plan": "pro", "pro_since": now_iso()}},
    )
    user = await users_col.find_one({"id": current["id"]}, {"_id": 0})
    return {"plan": user["plan"], "pro_since": user.get("pro_since"), "user": public_user(user)}


@api.post("/billing/cancel")
async def billing_cancel(current=Depends(get_current_user)):
    await users_col.update_one(
        {"id": current["id"]},
        {"$set": {"plan": "free", "pro_since": None}},
    )
    user = await users_col.find_one({"id": current["id"]}, {"_id": 0})
    return {"plan": user["plan"], "pro_since": None, "user": public_user(user)}


# --------------------------------------------------------------------------
# App wiring
# --------------------------------------------------------------------------
app.include_router(api)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get("CORS_ORIGINS", "*").split(","),
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
async def on_startup():
    await ensure_indexes()
    # Seed demo/test account for development + testing agent
    existing = await users_col.find_one({"email": DEMO_EMAIL})
    if not existing:
        await users_col.insert_one(
            {
                "id": gen_id(),
                "email": DEMO_EMAIL,
                "password_hash": hash_password(DEMO_PASSWORD),
                "plan": "free",
                "pro_since": None,
                "created_at": now_iso(),
            }
        )
        logger.info("Seeded demo account %s", DEMO_EMAIL)


@app.on_event("shutdown")
async def on_shutdown():
    from database import client

    client.close()
