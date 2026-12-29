from __future__ import annotations

import datetime
import hashlib
from http.server import BaseHTTPRequestHandler
from typing import Any, Dict, List

from api._lib import (
    check_passcode,
    enrich_news_with_claude,
    fetch_raw_rss_items,
    read_json_body,
    send_json,
    store_get,
    store_set,
    system_status,
)


def _merge_news(existing: List[Dict[str, Any]], incoming: List[Dict[str, Any]], max_items: int = 45) -> List[Dict[str, Any]]:
    by_id: Dict[str, Dict[str, Any]] = {}
    for item in existing:
        if isinstance(item, dict) and item.get("id"):
            by_id[item["id"]] = item
    for item in incoming:
        if isinstance(item, dict) and item.get("id"):
            # Prefer freshly AI-enriched items over un-enriched versions
            prev = by_id.get(item["id"])
            if not prev or (item.get("aiGenerated") and not prev.get("aiGenerated")):
                by_id[item["id"]] = item
    merged = list(by_id.values())
    merged.sort(key=lambda x: x.get("publishedAt") or "", reverse=True)
    return merged[:max_items]


class handler(BaseHTTPRequestHandler):
    def do_GET(self) -> None:
        if not check_passcode(self.headers):
            send_json(self, 401, {"ok": False, "locked": True, "error": "Passcode required.", "status": system_status()})
            return
        feed = store_get("news_feed", {"items": [], "lastRefreshedAt": None, "feedErrors": []})
        if not isinstance(feed, dict):
            feed = {"items": [], "lastRefreshedAt": None, "feedErrors": []}
        send_json(self, 200, {"ok": True, "feed": feed, "status": system_status()})

    def do_POST(self) -> None:
        if not check_passcode(self.headers):
            send_json(self, 401, {"ok": False, "error": "Passcode required to refresh or add news."})
            return
        try:
            body = read_json_body(self)
        except Exception:
            send_json(self, 400, {"ok": False, "error": "Invalid JSON payload."})
            return

        action = body.get("action") or "refresh"
        existing_feed = store_get("news_feed", {"items": [], "lastRefreshedAt": None, "feedErrors": []})
        existing_items = existing_feed.get("items") if isinstance(existing_feed, dict) else []

        if action == "add_custom":
            title = (body.get("title") or "").strip()
            url = (body.get("url") or "").strip()
            source = (body.get("source") or "Added by Shefali Patil").strip()
            notes = (body.get("snippet") or "").strip()
            region = (body.get("region") or "ERCOT").strip()
            if not title:
                send_json(self, 400, {"ok": False, "error": "Article title is required."})
                return

            item_id = "custom-" + hashlib.sha1(f"{title}{url}".encode("utf-8")).hexdigest()[:10]
            raw = [{
                "id": item_id,
                "title": title,
                "source": source,
                "region": region,
                "publishedAt": datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%d"),
                "url": url or "#",
                "rawSnippet": notes or title,
            }]
            enriched = enrich_news_with_claude(raw)
            if enriched:
                enriched[0]["addedByUser"] = True
            merged = _merge_news(existing_items, enriched)
            new_feed = {
                "items": merged,
                "lastRefreshedAt": existing_feed.get("lastRefreshedAt"),
                "feedErrors": existing_feed.get("feedErrors") or [],
            }
            store_set("news_feed", new_feed)
            send_json(self, 200, {"ok": True, "added": enriched[0] if enriched else None, "feed": new_feed, "status": system_status()})
            return

        # Default action: live RSS fetch + Claude summarization/flagging
        raw_items, feed_errors = fetch_raw_rss_items(limit=14)
        enriched_items = enrich_news_with_claude(raw_items)
        merged = _merge_news(existing_items, enriched_items)
        new_feed = {
            "items": merged,
            "lastRefreshedAt": datetime.datetime.now(datetime.timezone.utc).isoformat(),
            "feedErrors": feed_errors,
        }
        store_set("news_feed", new_feed)
        send_json(
            self,
            200,
            {
                "ok": True,
                "fetchedCount": len(enriched_items),
                "feed": new_feed,
                "status": system_status(),
            },
        )
