#!/usr/bin/env python3
"""
Local development server for Shefali's Grid Operations & AI Handoffs Learning Hub.
Serves static files AND routes /api/* to the exact same Vercel Python serverless handlers.

Usage:
    python3 dev_server.py [port]
"""

from __future__ import annotations

import os
import sys
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse

ROOT_DIR = os.path.dirname(os.path.abspath(__file__))
if ROOT_DIR not in sys.path:
    sys.path.insert(0, ROOT_DIR)

from api.cron import handler as cron_handler
from api.digest import handler as digest_handler
from api.explain import handler as explain_handler
from api.news import handler as news_handler
from api.state import handler as state_handler

API_ROUTES = {
    "/api/state": state_handler,
    "/api/news": news_handler,
    "/api/digest": digest_handler,
    "/api/explain": explain_handler,
    "/api/cron": cron_handler,
}


class DevRouter(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT_DIR, **kwargs)

    def _dispatch_api(self, method: str) -> bool:
        parsed = urlparse(self.path)
        clean_path = parsed.path.rstrip("/")
        target_cls = API_ROUTES.get(clean_path)
        if not target_cls:
            return False
        fn = getattr(target_cls, f"do_{method}", None)
        if fn is None:
            self.send_error(405, f"Method {method} not allowed")
            return True
        fn(self)
        return True

    def do_GET(self) -> None:
        if self._dispatch_api("GET"):
            return
        super().do_GET()

    def do_POST(self) -> None:
        if self._dispatch_api("POST"):
            return
        self.send_error(404, "Endpoint not found")

    def log_message(self, format: str, *args) -> None:
        sys.stdout.write(f"[hub] {self.address_string()} - {format % args}\n")
        sys.stdout.flush()


def main() -> None:
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8765
    server = ThreadingHTTPServer(("127.0.0.1", port), DevRouter)
    print(f"Grid Handoffs Learning Hub running at http://127.0.0.1:{port}")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nShutting down.")
        server.server_close()


if __name__ == "__main__":
    main()
