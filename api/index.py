from __future__ import annotations

import mimetypes
import os
from http.server import BaseHTTPRequestHandler
from urllib.parse import urlparse

from api._cron import handler as cron_handler
from api._digest import handler as digest_handler
from api._explain import handler as explain_handler
from api._lib import send_json
from api._news import handler as news_handler
from api._state import handler as state_handler

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PUBLIC_DIR = os.path.join(ROOT_DIR, "public")

API_ROUTES = {
    "/api/state": state_handler,
    "/api/news": news_handler,
    "/api/digest": digest_handler,
    "/api/explain": explain_handler,
    "/api/cron": cron_handler,
}

EXTRA_MIME = {
    ".js": "application/javascript; charset=utf-8",
    ".mjs": "application/javascript; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".html": "text/html; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".svg": "image/svg+xml",
}


class handler(BaseHTTPRequestHandler):
    def _dispatch_api(self, method: str) -> bool:
        clean_path = urlparse(self.path).path.rstrip("/")
        target_cls = API_ROUTES.get(clean_path)
        if not target_cls:
            return False
        fn = getattr(target_cls, f"do_{method}", None)
        if fn is None:
            send_json(self, 405, {"ok": False, "error": f"Method {method} not allowed"})
            return True
        fn(self)
        return True

    def _serve_static(self) -> None:
        raw_path = urlparse(self.path).path
        rel = raw_path.lstrip("/") or "index.html"
        full_path = os.path.realpath(os.path.join(PUBLIC_DIR, rel))
        public_real = os.path.realpath(PUBLIC_DIR)

        if not (full_path == public_real or full_path.startswith(public_real + os.sep)):
            send_json(self, 403, {"ok": False, "error": "Forbidden"})
            return

        if os.path.isdir(full_path):
            full_path = os.path.join(full_path, "index.html")

        if not os.path.isfile(full_path):
            # SPA fallback to index.html for non-API paths
            if not raw_path.startswith("/api/"):
                full_path = os.path.join(public_real, "index.html")
            else:
                send_json(self, 404, {"ok": False, "error": "API route not found"})
                return

        ext = os.path.splitext(full_path)[1].lower()
        ctype = EXTRA_MIME.get(ext) or mimetypes.guess_type(full_path)[0] or "application/octet-stream"
        try:
            with open(full_path, "rb") as fh:
                data = fh.read()
            self.send_response(200)
            self.send_header("Content-Type", ctype)
            self.send_header("Content-Length", str(len(data)))
            self.end_headers()
            self.wfile.write(data)
        except OSError:
            send_json(self, 404, {"ok": False, "error": "File not found"})

    def do_GET(self) -> None:
        if self._dispatch_api("GET"):
            return
        self._serve_static()

    def do_POST(self) -> None:
        if self._dispatch_api("POST"):
            return
        send_json(self, 404, {"ok": False, "error": "API route not found"})
