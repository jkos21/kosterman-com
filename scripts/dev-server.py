#!/usr/bin/env python3
"""Worktree-aware zero-dependency HTTP dev server for kosterman.com."""

from __future__ import annotations

import argparse
import errno
import functools
import http.server
import os
import signal
import subprocess
import sys

ROOT_START_PORT = 8120
WORKTREE_START_PORT = 8121
MAX_AUTO_PORT = 8199

ZERO_API_CSP = (
    "default-src 'self'; "
    "connect-src 'self'; "
    "img-src 'self' data: blob:; "
    "style-src 'self' 'unsafe-inline'; "
    "script-src 'self' 'wasm-unsafe-eval'; "
    "worker-src 'self' blob:;"
)


class PortfolioHTTPServer(http.server.ThreadingHTTPServer):
    allow_reuse_address = False


class HardenedNoCacheHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Content-Security-Policy", ZERO_API_CSP)
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("X-Frame-Options", "DENY")
        self.send_header("Referrer-Policy", "strict-origin-when-cross-origin")
        self.send_header(
            "Permissions-Policy",
            "camera=(), microphone=(), geolocation=(), payment=()",
        )
        self.send_header("Cache-Control", "no-store, max-age=0")
        self.send_header("Pragma", "no-cache")
        super().end_headers()


def detect_git_branch(serve_dir: str) -> str:
    try:
        result = subprocess.run(
            ["git", "-C", serve_dir, "rev-parse", "--abbrev-ref", "HEAD"],
            capture_output=True,
            text=True,
        )
        if result.returncode == 0 and result.stdout.strip():
            return result.stdout.strip()
    except OSError:
        pass
    return "unknown"


def is_linked_worktree(serve_dir: str) -> bool:
    git_path = os.path.join(serve_dir, ".git")
    return os.path.isfile(git_path)


def create_server(
    bind_host: str,
    explicit_port: int | None,
    serve_dir: str,
    linked_worktree: bool,
) -> PortfolioHTTPServer:
    handler_class = functools.partial(HardenedNoCacheHandler, directory=serve_dir)

    if explicit_port is not None:
        try:
            return PortfolioHTTPServer((bind_host, explicit_port), handler_class)
        except OSError as exc:
            print(
                f"[kosterman-com] Failed to bind {bind_host}:{explicit_port}: {exc}",
                file=sys.stderr,
            )
            sys.exit(1)

    start_port = WORKTREE_START_PORT if linked_worktree else ROOT_START_PORT
    for port in range(start_port, MAX_AUTO_PORT + 1):
        try:
            server = PortfolioHTTPServer((bind_host, port), handler_class)
            if not linked_worktree and port != ROOT_START_PORT:
                print(
                    f"[kosterman-com] Port {ROOT_START_PORT} busy; falling back to {port}",
                    file=sys.stderr,
                    flush=True,
                )
            return server
        except OSError as exc:
            if exc.errno == errno.EADDRINUSE:
                continue
            print(
                f"[kosterman-com] Failed to bind {bind_host}:{port}: {exc}",
                file=sys.stderr,
            )
            sys.exit(1)

    print(
        f"[kosterman-com] No free port found in range {start_port}-{MAX_AUTO_PORT} on {bind_host}",
        file=sys.stderr,
    )
    sys.exit(1)


def main() -> None:
    parser = argparse.ArgumentParser(description="Local static preview server for kosterman.com")
    parser.add_argument("--host", default="127.0.0.1", help="Bind address (default: 127.0.0.1)")
    parser.add_argument("--port", type=int, default=None, help="Explicit port to bind")
    args = parser.parse_args()

    serve_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
    branch = detect_git_branch(serve_dir)
    linked = is_linked_worktree(serve_dir)
    server = create_server(args.host, args.port, serve_dir, linked)
    actual_port = server.server_address[1]

    def _shutdown(_signum, _frame):
        print("\n[kosterman-com] Shutting down dev server...", flush=True)
        raise SystemExit(0)

    signal.signal(signal.SIGINT, _shutdown)
    signal.signal(signal.SIGTERM, _shutdown)

    print(
        f"[kosterman-com] Serving {serve_dir} (branch={branch}) at http://{args.host}:{actual_port}/",
        flush=True,
    )
    try:
        server.serve_forever()
    except (KeyboardInterrupt, SystemExit):
        pass
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
