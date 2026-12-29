from __future__ import annotations

from http.server import BaseHTTPRequestHandler
from typing import Any, Dict, List

from api._lib import (
    check_passcode,
    generate_weekly_digest,
    read_json_body,
    send_json,
    store_get,
    store_set,
    system_status,
)


class handler(BaseHTTPRequestHandler):
    def do_GET(self) -> None:
        if not check_passcode(self.headers):
            send_json(self, 401, {"ok": False, "locked": True, "error": "Passcode required.", "status": system_status()})
            return
        digest = store_get("weekly_digest", None)
        history = store_get("digest_history", [])
        send_json(
            self,
            200,
            {
                "ok": True,
                "digest": digest,
                "history": history if isinstance(history, list) else [],
                "status": system_status(),
            },
        )

    def do_POST(self) -> None:
        if not check_passcode(self.headers):
            send_json(self, 401, {"ok": False, "error": "Passcode required to regenerate weekly digest."})
            return
        try:
            body = read_json_body(self)
        except Exception:
            body = {}

        news_items: List[Dict[str, Any]] = body.get("newsItems") or []
        if not news_items:
            feed = store_get("news_feed", {"items": []})
            news_items = feed.get("items") or [] if isinstance(feed, dict) else []

        if not news_items:
            send_json(
                self,
                400,
                {"ok": False, "error": "No news items available yet. Refresh the news feed first."},
            )
            return

        digest, err = generate_weekly_digest(news_items)
        if err or not digest:
            send_json(self, 503, {"ok": False, "error": err or "Could not generate digest.", "status": system_status()})
            return

        history = store_get("digest_history", [])
        if not isinstance(history, list):
            history = []
        history = [digest] + [h for h in history if h.get("weekOf") != digest.get("weekOf")][:11]

        store_set("weekly_digest", digest)
        store_set("digest_history", history)
        send_json(
            self,
            200,
            {"ok": True, "digest": digest, "history": history, "status": system_status()},
        )
