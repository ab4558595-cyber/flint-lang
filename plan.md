# Flint (SaaS English-to-Code IDE) — Development Plan

## 1) Objectives
- Prove the **core workflow** end-to-end in isolation: **English → Claude Sonnet 4.5 → Python → sandbox exec → stdout**.
- Build a V1 dark-themed web IDE around the proven core: editor + run + output console + examples + program history + share/export.
- Add SaaS essentials: email/password auth (JWT), simulated $1/mo Pro tier UI + backend status.
- Ship with solid error handling, timeouts, and persisted program history in MongoDB.

---

## 2) Implementation Steps

### Phase 1 — Core POC (Isolation) (do not proceed until PASS)
1. **Env + model wiring**
   - Add `EMERGENT_LLM_KEY` to `/app/backend/.env`.
   - Verify `emergentintegrations` import + Claude model id: `claude-sonnet-4-5-20250929`.
2. **Create POC script**: `/app/backend/test_core.py`
   - Use `LlmChat(...).with_model("anthropic", "claude-sonnet-4-5-20250929")`.
   - Use `stream_message()` and assemble full text.
   - System prompt forces: **ONLY runnable Python**, **no markdown**, must `print()` results.
   - Strip accidental code fences defensively.
3. **Sandbox execution**
   - Write generated code to temp file.
   - Run via `subprocess` (`python3`) with:
     - timeout (~10s)
     - stdout/stderr capture
     - output size cap (truncate)
     - optional `resource.setrlimit` (CPU/AS) via `preexec_fn` where possible.
4. **POC test cases + scoring**
   - Prompts: sum first 10 primes; fizzbuzz 1..20; reverse words; sort+dedupe list.
   - Print PASS/FAIL per case; fail on timeout, runtime error, or empty stdout.
5. **Iterate prompt + execution constraints**
   - Adjust system prompt and sanitizer until consistent PASS.

**Phase 1 user stories**
1. As a developer, I can run `test_core.py` and see PASS for all prompts.
2. As a developer, I can see the exact generated Python code for each prompt.
3. As a developer, I can see stdout captured exactly as printed.
4. As a developer, runaway/infinite loops are stopped by timeout.
5. As a developer, errors are returned as stderr without crashing the process.

---

### Phase 2 — V1 App Development (core first; minimal bulk changes)
1. **Backend (FastAPI + Motor)**
   - App structure: `server.py` + `db.py` + `models.py` + `routes/*`.
   - Collections: `users`, `programs`.
   - Core endpoint (initially no auth to speed validation):
     - `POST /api/run` → {generated_code, stdout, stderr, success, execution_time_ms}.
   - Add `GET /api/examples` (seeded list).
2. **Frontend (React + Tailwind + shadcn/ui)**
   - Dark IDE layout:
     - Left: English editor + Run
     - Sidebar: programs list + examples
     - Right/bottom: output console + toggle “Generated Python”
   - States: running, success, error, timeout; copy-to-clipboard for output/code.
3. **Programs history (no auth yet, single-user mode)**
   - CRUD endpoints and UI wired end-to-end:
     - Create/save, list, open, rename/update, delete.
   - Store `last_output`, `last_code` for quick reload.
4. **Share/export basics**
   - Backend: generate `share_id` and `GET /api/programs/shared/{share_id}`.
   - Frontend: share link UI + export JSON/text download.
5. **End-to-end testing (V1)**
   - Run through core workflow in browser; fix any integration breaks.

**Phase 2 user stories**
1. As a user, I can type an English instruction, click Run, and see stdout in the console.
2. As a user, I can toggle to view the generated Python code.
3. As a user, I can save a program and see it in my history list.
4. As a user, I can open a saved program and re-run it.
5. As a user, I can use an example snippet to quickly test Flint.

---

### Phase 3 — Auth + Billing (simulated) + hardening
1. **Auth (JWT, email/password, bcrypt)**
   - `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`.
   - Protect: `/api/run`, `/api/programs/*`, billing endpoints.
   - Add a **test bypass user** (documented env toggle) for easier testing.
2. **Programs become per-user**
   - Enforce `owner_id` filtering for list/get/update/delete.
   - Sharing remains public only when `is_public=true`.
3. **Pricing/billing (UI only)**
   - Backend: `GET /api/billing/status`, `POST /api/billing/subscribe`, `POST /api/billing/cancel`.
   - Frontend pricing page: Free vs Pro ($1/mo) cards; status display.
4. **Security + reliability hardening**
   - Stronger sandbox limits (CPU/memory), disallow file/network where feasible.
   - Response truncation + structured error messages.
   - Store minimal run logs (execution time, success) on program save.
5. **End-to-end testing (full app)**
   - Validate all user stories including share/export + plan changes.

**Phase 3 user stories**
1. As a new user, I can sign up and then log in.
2. As a logged-in user, I can run English instructions and save results privately.
3. As a user, I can share a program publicly via a link when I enable sharing.
4. As a user, I can subscribe to Pro (simulated) and see my plan update immediately.
5. As a user, I can cancel Pro and revert to Free.

---

## 3) Next Actions
1. Write `EMERGENT_LLM_KEY` to `/app/backend/.env`.
2. Implement `/app/backend/test_core.py` with Claude streaming + sanitizer + sandbox exec.
3. Run POC repeatedly until all cases PASS.
4. After PASS: implement `POST /api/run` using the proven POC code.
5. Build the dark IDE React UI and wire to `/api/run` + examples.

---

## 4) Success Criteria
- **POC success**: `python3 /app/backend/test_core.py` returns PASS for all test prompts with stable, non-empty stdout and no hangs.
- **Core app success**: In-browser run produces stdout + shows generated code; timeouts/errors are clearly displayed.
- **Persistence success**: Programs CRUD works and persists in MongoDB; reopen shows last output/code.
- **Share/export success**: Public link loads shared program; export downloads program.
- **SaaS success**: Auth works; simulated Pro subscribe/cancel updates plan UI + backend status.
