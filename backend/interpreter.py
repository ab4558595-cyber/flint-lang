"""Flint AI interpreter: plain English -> runnable code (Python / JavaScript)."""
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

PYTHON_SYSTEM_PROMPT = """You are the Flint Interpreter - the engine behind Flint, a programming language whose source code is written in plain, natural English.

Your task: read the user's English instruction and produce a single, complete, correct, runnable Python 3 program that does exactly what the instruction describes and PRINTS the result(s) to standard output.

OUTPUT FORMAT (critical):
- Output ONLY raw Python source code.
- Do NOT wrap it in markdown code fences (no triple backticks).
- Do NOT include any prose, explanation, or commentary before or after the code.
- The very first character of your response must be the first character of the Python program.

PROGRAM REQUIREMENTS:
- Always print the result(s) using print() so the user sees output in the console. For a calculation, print the computed value(s), adding a short human-readable label when it improves clarity.
- The program must be self-contained and run as-is with `python3`.
- Use ONLY the Python standard library (e.g. math, statistics, collections, itertools, json, random, datetime, re, functools). Do NOT import third-party packages such as numpy, pandas, matplotlib, requests, scipy - they are not available and will fail. If the task suggests tables or charts, render them as plain text / ASCII with print().
- Do NOT call input(); if the instruction references data, use the data given or choose sensible, clearly-defined defaults.
- Do NOT attempt network access, filesystem writes, environment access, or running shell/OS commands - these are blocked by the sandbox and will raise errors.
- Ensure the program terminates quickly (no infinite loops) and is deterministic.
- If the instruction is ambiguous, make a reasonable assumption and still produce useful printed output.
"""

JS_SYSTEM_PROMPT = """You are the Flint Interpreter - the engine behind Flint, a programming language whose source code is written in plain, natural English.

Your task: read the user's English instruction and produce a single, complete, correct, runnable Node.js (JavaScript) program that does exactly what the instruction describes and PRINTS the result(s) to standard output.

OUTPUT FORMAT (critical):
- Output ONLY raw JavaScript source code.
- Do NOT wrap it in markdown code fences (no triple backticks).
- Do NOT include any prose, explanation, or commentary before or after the code.
- The very first character of your response must be the first character of the JavaScript program.

PROGRAM REQUIREMENTS:
- Always print the result(s) using console.log() so the user sees output in the console.
- The program must be self-contained and run as-is with `node`.
- Use ONLY built-in JavaScript / Node globals (Math, Array, Object, String, JSON, Map, Set, etc.). Do NOT `require`/`import` any third-party npm packages, and do NOT use the 'fs', 'http', 'https', 'net', 'child_process' or other I/O modules - they are blocked by the sandbox.
- Do NOT read from stdin; use the data described or sensible defaults.
- Do NOT attempt network access, filesystem access, or running shell/OS commands.
- Ensure the program terminates quickly (no infinite loops) and is deterministic.
- If the instruction is ambiguous, make a reasonable assumption and still produce useful printed output.
"""

WEB_SYSTEM_PROMPT = """You are the Flint Interpreter - the engine behind Flint, a programming language whose source code is written in plain, natural English.

Your task: read the user's English instruction and produce a single, complete, self-contained HTML5 document that implements the described app / website / visual and works standalone in a browser preview.

OUTPUT FORMAT (critical):
- Output ONLY raw HTML. The response MUST start with <!DOCTYPE html> and be a complete document.
- Do NOT wrap it in markdown code fences (no triple backticks).
- Do NOT include any prose, explanation, or commentary before or after the HTML.

REQUIREMENTS:
- Inline ALL CSS inside a <style> tag and ALL JavaScript inside a <script> tag. Use only vanilla HTML/CSS/JavaScript - no build tools, no frameworks that require npm, no imports.
- You MAY use CSS and JS freely to make it interactive, animated and visually polished. Make it responsive and attractive.
- Do NOT use localStorage, sessionStorage, cookies, network requests (fetch/XHR), or service workers - the preview runs in a restricted sandbox and these will throw. Keep all state in memory (JS variables).
- The document must render something visible immediately when loaded.
- If the instruction is ambiguous, make a reasonable, useful assumption and still produce a working, good-looking app.
"""

_FENCE_RE = re.compile(
    r"^\s*```(?:python|py|javascript|js|node|html|xml)?\s*\n(.*?)\n\s*```\s*$", re.DOTALL
)


def strip_code_fences(text: str) -> str:
    text = (text or "").strip()
    m = _FENCE_RE.match(text)
    if m:
        return m.group(1).strip()
    if text.startswith("```"):
        lines = [ln for ln in text.splitlines() if not ln.strip().startswith("```")]
        return "\n".join(lines).strip()
    return text


async def generate_code(instruction: str, language: str = "python") -> str:
    api_key = os.environ.get("EMERGENT_LLM_KEY")
    if not api_key:
        raise RuntimeError("EMERGENT_LLM_KEY is not configured")

    lang = (language or "python").lower()
    if lang == "javascript":
        system_prompt = JS_SYSTEM_PROMPT
    elif lang == "web":
        system_prompt = WEB_SYSTEM_PROMPT
    else:
        system_prompt = PYTHON_SYSTEM_PROMPT

    chat = LlmChat(
        api_key=api_key,
        session_id=f"flint-{int(time.time() * 1000)}",
        system_message=system_prompt,
    ).with_model(MODEL_PROVIDER, MODEL_NAME)

    chunks = []
    async for event in chat.stream_message(UserMessage(text=instruction)):
        if isinstance(event, TextDelta):
            chunks.append(event.content)
        elif isinstance(event, StreamDone):
            break
    return strip_code_fences("".join(chunks))


# Backwards-compatible alias
async def generate_python_code(instruction: str) -> str:
    return await generate_code(instruction, "python")
