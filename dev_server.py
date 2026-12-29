#!/usr/bin/env python3
"""
Local development server for Shefali Patil's Grid Operations & AI Handoffs Learning Hub.
Routes all static files and /api/* requests through the exact same Vercel entrypoint (api/index.py).

Usage:
    python3 dev_server.py [port]
"""

from __future__ import annotations

import os
import sys
from http.server import ThreadingHTTPServer

ROOT_DIR = os.path.dirname(os.path.abspath(__file__))
if ROOT_DIR not in sys.path:
    sys.path.insert(0, ROOT_DIR)

from api.index import handler as AppHandler


class LocalHandler(AppHandler):
    def log_message(self, format: str, *args) -> None:
        sys.stdout.write(f"[hub] {self.address_string()} - {format % args}\n")
        sys.stdout.flush()


def main() -> None:
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8765
    server = ThreadingHTTPServer(("127.0.0.1", port), LocalHandler)
    print(f"Grid Handoffs Learning Hub running at http://127.0.0.1:{port}")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nShutting down.")
        server.server_close()


if __name__ == "__main__":
    main()
