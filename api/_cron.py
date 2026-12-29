from __future__ import annotations

import datetime
import os
from http.server import BaseHTTPRequestHandler

from api._lib import (
    enrich_news_with_claude,
    fetch_raw_rss_items,
    generate_weekly_digest,
    send_json,
    store_get,
    store_set,
    system_status,
)
from api._news import _merge_news


class handler(BaseHTTPRequestHandler):
    def do_GET(self) -> None:
        cron_secret = os.environ.get("CRON_SECRET", "").strip()
        if cron_secret:
            auth = (self.headers.get("Authorization") or "").strip()
            if auth != f"Bearer {cron_secret}":
                send_json(self, 401, {"ok": False, "error": "Unauthorized cron trigger."})
                return

        existing_feed = store_get("news_feed", {"items": [], "lastRefreshedAt": None, "feedErrors": []})
        existing_items = existing_feed.get("items") if isinstance(existing_feed, dict) else []

        raw_items, feed_errors = fetch_raw_rss_items(limit=14)
        enriched = enrich_news_with_claude(raw_items)
        merged = _merge_news(existing_items, enriched)

        now = datetime.datetime.now(datetime.timezone.utc)
        new_feed = {
            "items": merged,
            "lastRefreshedAt": now.isoformat(),
            "feedErrors": feed_errors,
        }
        store_set("news_feed", new_feed)

        # Regenerate weekly digest automatically on Mondays or if older than 6 days
        digest_updated = False
        current_digest = store_get("weekly_digest", None)
        should_refresh_digest = current_digest is None or now.weekday() == 0
        if current_digest and current_digest.get("generatedAt"):
            try:
                prev = datetime.datetime.fromisoformat(current_digest["generatedAt"].replace("Z", "+00:00"))
                if (now - prev).days >= 6:
                    should_refresh_digest = True
            except Exception:
                pass

        if should_refresh_digest and merged:
            digest, _err = generate_weekly_digest(merged)
            if digest:
                history = store_get("digest_history", [])
                if not isinstance(history, list):
                    history = []
                history = [digest] + [h for h in history if h.get("weekOf") != digest.get("weekOf")][:11]
                store_set("weekly_digest", digest)
                store_set("digest_history", history)
                digest_updated = True

        send_json(
            self,
            200,
            {
                "ok": True,
                "fetchedCount": len(enriched),
                "totalNews": len(merged),
                "digestUpdated": digest_updated,
                "feedErrors": feed_errors,
                "status": system_status(),
            },
        )
