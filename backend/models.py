import uuid
from datetime import datetime, timezone
from typing import Optional
from pydantic import BaseModel, EmailStr, Field


def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def gen_id() -> str:
    return str(uuid.uuid4())


def gen_share_id() -> str:
    return uuid.uuid4().hex[:12]


# ---------- Auth ----------
class RegisterRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=6, max_length=200)


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class PublicUser(BaseModel):
    id: str
    email: str
    plan: str = "free"
    created_at: str
    pro_since: Optional[str] = None


class AuthResponse(BaseModel):
    token: str
    user: PublicUser


# ---------- Interpreter ----------
class RunRequest(BaseModel):
    instruction: str = Field(min_length=1, max_length=8000)
    language: str = "python"


class RunResponse(BaseModel):
    generated_code: str
    stdout: str
    stderr: str
    success: bool
    execution_time_ms: int
    truncated: bool = False
    language: str = "python"
    preview_html: str = ""


# ---------- Programs ----------
class ProgramCreate(BaseModel):
    title: str = Field(default="Untitled program", max_length=200)
    english_source: str = Field(default="", max_length=8000)
    language: str = "python"
    last_code: str = ""
    last_output: str = ""
    last_stderr: str = ""
    last_success: Optional[bool] = None


class ProgramUpdate(BaseModel):
    title: Optional[str] = Field(default=None, max_length=200)
    english_source: Optional[str] = Field(default=None, max_length=8000)
    language: Optional[str] = None
    last_code: Optional[str] = None
    last_output: Optional[str] = None
    last_stderr: Optional[str] = None
    last_success: Optional[bool] = None
    is_public: Optional[bool] = None
