"""
Flint Core POC
==============
Proves the core workflow in isolation:
  English instruction -> Claude Sonnet 4.5 (AI interpreter) -> Python code
  -> safe sandbox execution (subprocess + timeout + captured stdout) -> printed output

Run:  python3 /app/backend/test_core.py
"""
import os
import re
import sys
import asyncio
import tempfile
import subprocess
import resource
import time
from pathlib import Path
from dotenv import load_dotenv

ROOT = Path(__file__).parent
load_dotenv(ROOT / ".env")

from emergentintegrations.llm.chat import LlmChat, UserMessage, TextDelta, StreamDone

EMERGENT_LLM_KEY = os.environ.get("EMERGENT_LLM_KEY")
MODEL_PROVIDER = "anthropic"
MODEL_NAME = "claude-sonnet-4-5-20250929"

SYSTEM_PROMPT = """You are the Flint interpreter. Flint is a programming language where the source code is written in plain English.
Your job: translate the user's plain-English instruction into a single, complete, runnable Python 3 program that performs exactly what is described and PRINTS the results to standard output.

STRICT RULES:
1. Output ONLY raw Python code. No explanations, no comments about what you are doing, no markdown, no ``` fences.
2. The program MUST print its result(s) using print(). If the instruction implies a computation, print the computed value(s) clearly.
3. Use only the Python standard library. Do NOT access the network, filesystem, environment variables, or run shell commands.
4. Do NOT use input(); assume all needed data is described in the instruction or choose sensible defaults.
5. Keep it deterministic and terminating. Avoid infinite loops.
6. The code must be self-contained and executable as-is with `python3 file.py`.
"""

CODE_FENCE_RE = re.compile(r"^\s*```(?:python|py)?\s*\n(.*?)\n\s*```\s*$", re.DOTALL)


def strip_code_fences(text: str) -> str:
    """Remove accidental markdown fences and leading/trailing noise."""
    text = text.strip()
    m = CODE_FENCE_RE.match(text)
    if m:
        return m.group(1).strip()
    # fallback: strip stray ``` lines
    if text.startswith("```"):
        lines = text.splitlines()
        lines = [l for l in lines if not l.strip().startswith("```")]
        return "\n".join(lines).strip()
    return text


async def generate_code(instruction: str) -> str:
    chat = LlmChat(
        api_key=EMERGENT_LLM_KEY,
        session_id=f"poc-{int(time.time()*1000)}",
        system_message=SYSTEM_PROMPT,
    ).with_model(MODEL_PROVIDER, MODEL_NAME)

    user_message = UserMessage(text=instruction)
    chunks = []
    async for event in chat.stream_message(user_message):
        if isinstance(event, TextDelta):
            chunks.append(event.content)
        elif isinstance(event, StreamDone):
            break
    return strip_code_fences("".join(chunks))


def _limit_resources():
    # Best-effort resource limits (Linux). CPU seconds and address space.
    try:
        resource.setrlimit(resource.RLIMIT_CPU, (8, 10))
    except Exception:
        pass
    try:
        # 512 MB address space cap
        resource.setrlimit(resource.RLIMIT_AS, (512 * 1024 * 1024, 512 * 1024 * 1024))
    except Exception:
        pass


def safe_execute(code: str, timeout: int = 10):
    """Execute python code in an isolated subprocess. Returns (success, stdout, stderr, elapsed_ms)."""
    with tempfile.TemporaryDirectory() as tmpdir:
        script_path = os.path.join(tmpdir, "program.py")
        with open(script_path, "w") as f:
            f.write(code)
        start = time.time()
        try:
            proc = subprocess.run(
                [sys.executable, "-I", script_path],
                capture_output=True,
                text=True,
                timeout=timeout,
                cwd=tmpdir,
                preexec_fn=_limit_resources,
                env={"PATH": "/usr/bin:/bin", "PYTHONDONTWRITEBYTECODE": "1"},
            )
            elapsed = int((time.time() - start) * 1000)
            out = proc.stdout[:20000]
            err = proc.stderr[:5000]
            success = proc.returncode == 0
            return success, out, err, elapsed
        except subprocess.TimeoutExpired:
            elapsed = int((time.time() - start) * 1000)
            return False, "", f"Execution timed out after {timeout}s", elapsed


TEST_CASES = [
    ("Add up the first 10 prime numbers and print the total.", lambda out: "129" in out),
    ("Print the FizzBuzz sequence from 1 to 20.", lambda out: "Fizz" in out and "Buzz" in out and "FizzBuzz" in out),
    ("Take the sentence 'the quick brown fox' and print it with the words in reverse order.", lambda out: "fox quick" in out or "fox brown quick the" in out),
    ("Given the list [5, 3, 8, 3, 1, 8, 9], remove duplicates, sort ascending, and print the result.", lambda out: "1" in out and "9" in out and "[1, 3, 5, 8, 9]" in out.replace(" ", " ")),
]


async def main():
    print("=" * 70)
    print("FLINT CORE POC — English -> Claude Sonnet 4.5 -> Python -> Sandbox")
    print("=" * 70)
    if not EMERGENT_LLM_KEY:
        print("FAIL: EMERGENT_LLM_KEY not set")
        sys.exit(1)

    passed = 0
    for i, (instruction, checker) in enumerate(TEST_CASES, 1):
        print(f"\n--- Test {i}: {instruction}")
        try:
            code = await generate_code(instruction)
        except Exception as e:
            print(f"  [GEN ERROR] {e}")
            continue
        print("  Generated code:")
        for line in code.splitlines():
            print(f"    | {line}")
        success, out, err, elapsed = safe_execute(code)
        print(f"  Exec: success={success} time={elapsed}ms")
        print(f"  STDOUT: {out.strip()[:300]!r}")
        if err.strip():
            print(f"  STDERR: {err.strip()[:300]!r}")
        ok = success and bool(out.strip()) and checker(out)
        print(f"  RESULT: {'PASS' if ok else 'FAIL'}")
        if ok:
            passed += 1

    print("\n" + "=" * 70)
    print(f"SUMMARY: {passed}/{len(TEST_CASES)} passed")
    print("=" * 70)
    sys.exit(0 if passed == len(TEST_CASES) else 1)


if __name__ == "__main__":
    asyncio.run(main())
