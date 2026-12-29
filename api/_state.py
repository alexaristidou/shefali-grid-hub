from __future__ import annotations

import datetime
from http.server import BaseHTTPRequestHandler
from typing import Any, Dict

from api._lib import (
    check_passcode,
    read_json_body,
    send_json,
    store_get,
    store_set,
    system_status,
)

DEFAULT_USER_STATE: Dict[str, Any] = {
    "moduleStatus": {},       # { moduleId: "not_started" | "in_progress" | "covered" }
    "moduleNotes": {},        # { moduleId: "markdown / text notes" }
    "grantNotes": {},         # { objId: "notes" }
    "customGlossary": [],     # [ { term, fullName, category, definition, addedAt } ]
    "bookmarkedNews": [],     # [ newsId, ... ]
    "newsMemos": {},          # { newsId: "research memo" }
    "savedCases": [],         # [ execEdCaseObject, ... ]
    "customTopics": [],       # [ { id, title, notes, status } ]
    "updatedAt": None,
}


class handler(BaseHTTPRequestHandler):
    def do_GET(self) -> None:
        if not check_passcode(self.headers):
            send_json(self, 401, {"ok": False, "locked": True, "error": "Passcode required.", "status": system_status()})
            return
        state = store_get("user_state", DEFAULT_USER_STATE)
        if not isinstance(state, dict):
            state = dict(DEFAULT_USER_STATE)
        for k, v in DEFAULT_USER_STATE.items():
            state.setdefault(k, v)
        send_json(self, 200, {"ok": True, "state": state, "status": system_status()})

    def do_POST(self) -> None:
        if not check_passcode(self.headers):
            send_json(self, 401, {"ok": False, "error": "Passcode required to save updates."})
            return
        try:
            body = read_json_body(self)
        except Exception:
            send_json(self, 400, {"ok": False, "error": "Invalid JSON payload."})
            return

        if body.get("action") == "verify_passcode":
            send_json(self, 200, {"ok": True, "verified": True, "status": system_status()})
            return

        incoming = body.get("state")
        if not isinstance(incoming, dict):
            send_json(self, 400, {"ok": False, "error": "Missing 'state' object."})
            return

        merged = dict(DEFAULT_USER_STATE)
        for k in DEFAULT_USER_STATE:
            if k in incoming:
                merged[k] = incoming[k]
        merged["updatedAt"] = datetime.datetime.now(datetime.timezone.utc).isoformat()

        persisted = store_set("user_state", merged)
        send_json(
            self,
            200,
            {
                "ok": True,
                "persisted": persisted,
                "state": merged,
                "status": system_status(),
            },
        )
