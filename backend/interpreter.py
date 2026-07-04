"""Flint AI interpreter: plain English -> runnable Python via Claude Sonnet 4.5."""
import os
import re
import time

from emergentintegrations.llm.chat import (
    LlmChat,
    UserMessage,
    TextDelta,
    StreamDone,
)

MODEL_PROVIDER = "anthropic"
MODEL_NAME = "claude-sonnet-4-5-20250929"

SYSTEM_PROMPT = """You are the Flint Interpreter — the engine behind Flint, a programming language whose source code is written in plain, natural English.

Your task: read the user's English instruction and produce a single, complete, correct, runnable Python 3 program that does exactly what the instruction describes and PRINTS the result(s) to standard output.

OUTPUT FORMAT (critical):
- Output ONLY raw Python source code.
- Do NOT wrap it in markdown code fences (no triple backticks).
- Do NOT include any prose, explanation, or commentary before or after the code.
- The very first character of your response must be the first character of the Python program.

PROGRAM REQUIREMENTS:
- Always print the result(s) using print() so the user sees output in the console. For a calculation, print the computed value(s), adding a short human-readable label when it improves clarity.
- The program must be self-contained and run as-is with `python3`.
- Do NOT call input(); if the instruction references data, use the data given or choose sensible, clearly-defined defaults.
- You may use the Python standard library. numpy and pandas are available if genuinely helpful.
- Do NOT attempt network access, filesystem writes, environment access, or running shell/OS commands — these are blocked by the sandbox and will raise errors.
- Ensure the program terminates quickly (no infinite loops) and is deterministic.
- If the instruction is ambiguous, make a reasonable assumption and still produce useful printed output.
"""

_FENCE_RE = re.compile(r"^\s*```(?:python|py)?\s*\n(.*?)\n\s*```\s*$", re.DOTALL)


def strip_code_fences(text: str) -> str:
    text = (text or "").strip()
    m = _FENCE_RE.match(text)
    if m:
        return m.group(1).strip()
    if text.startswith("```"):
        lines = [ln for ln in text.splitlines() if not ln.strip().startswith("```")]
        return "\n".join(lines).strip()
    return text


async def generate_python_code(instruction: str) -> str:
    api_key = os.environ.get("EMERGENT_LLM_KEY")
    if not api_key:
        raise RuntimeError("EMERGENT_LLM_KEY is not configured")

    chat = LlmChat(
        api_key=api_key,
        session_id=f"flint-{int(time.time() * 1000)}",
        system_message=SYSTEM_PROMPT,
    ).with_model(MODEL_PROVIDER, MODEL_NAME)

    chunks = []
    async for event in chat.stream_message(UserMessage(text=instruction)):
        if isinstance(event, TextDelta):
            chunks.append(event.content)
        elif isinstance(event, StreamDone):
            break
    return strip_code_fences("".join(chunks))
