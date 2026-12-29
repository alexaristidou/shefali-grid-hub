from __future__ import annotations

from http.server import BaseHTTPRequestHandler

from api._lib import (
    call_claude,
    check_passcode,
    extract_json_block,
    read_json_body,
    send_json,
    system_status,
)


class handler(BaseHTTPRequestHandler):
    def do_POST(self) -> None:
        if not check_passcode(self.headers):
            send_json(self, 401, {"ok": False, "error": "Passcode required to use live Claude 'Explain This'."})
            return
        try:
            body = read_json_body(self)
        except Exception:
            send_json(self, 400, {"ok": False, "error": "Invalid JSON payload."})
            return

        query = (body.get("query") or "").strip()
        context = (body.get("context") or "").strip()
        if not query:
            send_json(self, 400, {"ok": False, "error": "Please enter a term, rule, or excerpt to explain."})
            return

        prompt = f"""Shefali Patil clicked "Explain This" on the following power-sector term, rule, or excerpt:

QUERY:
{query}

{f"ADDITIONAL CONTEXT: {context}" if context else ""}

Provide a crystal-clear, scholarly explanation tailored to an organizational decision-making & accountability scholar who is new to the power sector.
Return ONLY a valid JSON object with these exact keys:
{{
  "title": "Clean name or expanded acronym",
  "firstPrinciples": "2-3 clear paragraphs explaining the technical/operational/regulatory concept from first principles—zero unexplained jargon.",
  "orgGovernanceLens": "1-2 sharp paragraphs connecting this concept to inter-organizational handoffs, authority/accountability, stated expectations, Carlile's Transfer/Translate/Transform boundaries, or cognitive flexibility (never oversimplify org theory).",
  "ercotVsPjm": "2-3 sentences contrasting how this plays out in ERCOT (Texas) vs. PJM (Pennsylvania/FERC), or noting where it applies across both.",
  "researchHook": "1 concise sentence on how this connects to her 5-year grant (Obj 1/2/3) or McCombs/Wharton exec ed.",
  "glossaryEntry": {{
    "term": "Short acronym or term",
    "fullName": "Expanded full name",
    "category": "One of: Grid Roles, ERCOT & Texas, PJM & Federal, NERC & Standards, Control Room Ops, AI & Large Loads, Governance & Rates",
    "definition": "Tight 1-2 sentence glossary definition."
  }}
}}"""

        text, err = call_claude(prompt, fast=False, max_tokens=1500, temperature=0.2)
        if err or not text:
            send_json(
                self,
                503,
                {
                    "ok": False,
                    "error": err or "Claude API unavailable.",
                    "status": system_status(),
                },
            )
            return

        parsed = extract_json_block(text)
        if not isinstance(parsed, dict):
            parsed = {
                "title": query[:80],
                "firstPrinciples": text,
                "orgGovernanceLens": "",
                "ercotVsPjm": "",
                "researchHook": "",
            }

        send_json(self, 200, {"ok": True, "explanation": parsed, "status": system_status()})
