"""Hardened sandbox for executing AI-generated code (Python & JavaScript).

Each program runs in an isolated subprocess with:
  * Python: an audit hook that blocks network, process spawning and external
    file writes.
  * JavaScript (Node): a preload bootstrap that blocks dangerous core modules
    (network / process / fs) and disables fetch.
  * stdin redirected to /dev/null (so input()/readline never hang).
  * OS resource limits (CPU time, output file size).
  * a wall-clock timeout to stop slow/blocking programs.
  * captured + size-capped stdout / stderr and clean tracebacks.
"""
import os
import sys
import time
import shutil
import tempfile
import subprocess

try:
    import resource  # Linux only
except Exception:  # pragma: no cover
    resource = None

MAX_OUTPUT = 20000
MAX_STDERR = 6000
DEFAULT_TIMEOUT = 10

# --------------------------------------------------------------------------
# Python sandbox runner
# --------------------------------------------------------------------------
PY_RUNNER_SRC = r'''
import sys, os, traceback

_SANDBOX_DIR = os.path.abspath(sys.argv[1])
_PROGRAM = sys.argv[2]

_BLOCKED_PREFIXES = (
    "os.exec", "os.spawn", "os.posix_spawn",
    "urllib.", "socket.", "ftplib.", "smtplib.", "ctypes.", "winreg.",
)
_BLOCKED_EVENTS = {
    "subprocess.Popen", "os.system", "os.fork", "os.forkpty",
    "http.client.connect",
}


def _audit(event, args):
    if event in _BLOCKED_EVENTS:
        raise PermissionError("Flint sandbox blocked a disallowed operation: %s" % event)
    for p in _BLOCKED_PREFIXES:
        if event.startswith(p):
            raise PermissionError("Flint sandbox blocked a disallowed operation: %s" % event)
    if event == "open":
        path = args[0]
        mode = args[1] if len(args) > 1 else None
        flags = args[2] if len(args) > 2 else None
        is_write = False
        if mode and any(c in str(mode) for c in ("w", "a", "x", "+")):
            is_write = True
        if isinstance(flags, int):
            wr = os.O_WRONLY | os.O_RDWR | os.O_CREAT | os.O_APPEND | os.O_TRUNC
            if flags & wr:
                is_write = True
        if is_write:
            try:
                ap = os.path.abspath(str(path))
            except Exception:
                ap = str(path)
            if not ap.startswith(_SANDBOX_DIR):
                raise PermissionError(
                    "Flint sandbox: writing files outside the sandbox is disabled"
                )


sys.addaudithook(_audit)

with open(_PROGRAM, "r") as _f:
    _code = _f.read()

_g = {"__name__": "__main__", "__file__": "flint_program.py", "__builtins__": __builtins__}
try:
    exec(compile(_code, "flint_program.py", "exec"), _g)
except SystemExit:
    pass
except BaseException:
    et, ev, tb = sys.exc_info()
    frames = [fr for fr in traceback.extract_tb(tb) if fr.filename == "flint_program.py"]
    parts = ["Traceback (most recent call last):\n"]
    if frames:
        parts += traceback.format_list(frames)
    parts += traceback.format_exception_only(et, ev)
    sys.stderr.write("".join(parts))
    sys.exit(1)
'''

# --------------------------------------------------------------------------
# JavaScript (Node) sandbox bootstrap
# --------------------------------------------------------------------------
JS_BOOTSTRAP_SRC = r'''
'use strict';
(function () {
  const Module = require('module');
  const origLoad = Module._load;
  const blocked = new Set([
    'child_process', 'http', 'https', 'http2', 'net', 'tls', 'dgram', 'dns',
    'cluster', 'worker_threads', 'vm', 'inspector', 'repl', 'fs', 'fs/promises',
    'v8', 'trace_events', 'async_hooks'
  ]);
  Module._load = function (request) {
    const base = String(request).replace(/^node:/, '');
    if (blocked.has(base)) {
      throw new Error('Flint sandbox: module "' + request + '" is disabled');
    }
    return origLoad.apply(this, arguments);
  };
  try {
    globalThis.fetch = function () {
      throw new Error('Flint sandbox: network access is disabled');
    };
  } catch (e) {}
})();
'''


def _apply_limits():  # runs in the child process before exec
    if resource is None:
        return
    try:
        resource.setrlimit(resource.RLIMIT_CPU, (8, 10))
    except Exception:
        pass
    try:
        resource.setrlimit(resource.RLIMIT_FSIZE, (10 * 1024 * 1024, 10 * 1024 * 1024))
    except Exception:
        pass


def _child_env(d: str) -> dict:
    return {
        "PATH": "/usr/bin:/bin:/usr/local/bin",
        "HOME": d,
        "TMPDIR": d,
        "LC_ALL": "C.UTF-8",
        "LANG": "C.UTF-8",
        "NODE_OPTIONS": "",
    }


def _finish(proc, start, timeout_used):
    elapsed = int((time.time() - start) * 1000)
    out = proc.stdout or ""
    err = proc.stderr or ""
    truncated = len(out) > MAX_OUTPUT
    out = out[:MAX_OUTPUT]
    if truncated:
        out += "\n... [output truncated]"
    return {
        "success": proc.returncode == 0,
        "stdout": out,
        "stderr": err[:MAX_STDERR],
        "execution_time_ms": elapsed,
        "truncated": truncated,
        "exit_code": proc.returncode,
    }


def _timeout_result(start, timeout):
    elapsed = int((time.time() - start) * 1000)
    return {
        "success": False,
        "stdout": "",
        "stderr": (
            "Execution timed out after %ds. Your program may contain an infinite "
            "loop, be waiting for input, or be too slow." % timeout
        ),
        "execution_time_ms": elapsed,
        "truncated": False,
        "exit_code": None,
    }


def run_user_code(code: str, timeout: int = DEFAULT_TIMEOUT) -> dict:
    """Run Python code in the sandbox."""
    with tempfile.TemporaryDirectory(prefix="flint_") as d:
        program_path = os.path.join(d, "flint_program.py")
        runner_path = os.path.join(d, "_runner.py")
        with open(program_path, "w") as f:
            f.write(code)
        with open(runner_path, "w") as f:
            f.write(PY_RUNNER_SRC)

        start = time.time()
        try:
            proc = subprocess.run(
                [sys.executable, "-I", "-B", runner_path, d, program_path],
                capture_output=True,
                text=True,
                timeout=timeout,
                cwd=d,
                env=_child_env(d),
                stdin=subprocess.DEVNULL,
                preexec_fn=_apply_limits if resource is not None else None,
            )
            return _finish(proc, start, timeout)
        except subprocess.TimeoutExpired:
            return _timeout_result(start, timeout)


def run_javascript(code: str, timeout: int = DEFAULT_TIMEOUT) -> dict:
    """Run JavaScript (Node.js) code in the sandbox."""
    node = shutil.which("node") or "/usr/bin/node"
    with tempfile.TemporaryDirectory(prefix="flint_") as d:
        program_path = os.path.join(d, "flint_program.js")
        boot_path = os.path.join(d, "_bootstrap.js")
        with open(program_path, "w") as f:
            f.write(code)
        with open(boot_path, "w") as f:
            f.write(JS_BOOTSTRAP_SRC)

        start = time.time()
        try:
            proc = subprocess.run(
                [node, "--no-warnings", "--require", boot_path, program_path],
                capture_output=True,
                text=True,
                timeout=timeout,
                cwd=d,
                env=_child_env(d),
                stdin=subprocess.DEVNULL,
                preexec_fn=_apply_limits if resource is not None else None,
            )
            return _finish(proc, start, timeout)
        except subprocess.TimeoutExpired:
            return _timeout_result(start, timeout)


def run_code(code: str, language: str = "python", timeout: int = DEFAULT_TIMEOUT) -> dict:
    if (language or "python").lower() == "javascript":
        return run_javascript(code, timeout=timeout)
    return run_user_code(code, timeout=timeout)
