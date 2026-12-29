from __future__ import annotations

import datetime
import email.utils
import hashlib
import hmac
import html
import json
import os
import re
import ssl
import urllib.error
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from typing import Any, Dict, List, Optional, Tuple

# ---------------------------------------------------------------------------
# Environment & Configuration
# ---------------------------------------------------------------------------

def load_local_env() -> None:
    """Load .env or .env.local when running locally (never overrides real env vars)."""
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    for filename in (".env.local", ".env"):
        path = os.path.join(root, filename)
        if os.path.exists(path):
            try:
                with open(path, "r", encoding="utf-8") as fh:
                    for raw in fh:
                        line = raw.strip()
                        if not line or line.startswith("#") or "=" not in line:
                            continue
                        key, val = line.split("=", 1)
                        key = key.strip()
                        val = val.strip().strip('"').strip("'")
                        if key and key not in os.environ:
                            os.environ[key] = val
            except OSError:
                pass


load_local_env()

SHEFALI_SYSTEM_PROMPT = """You are the research and learning intelligence partner for Shefali Patil:
- Identity: Associate Professor of Management (Texas McCombs) & Senior Fellow (Wharton Accountable AI Lab).
- Voice & Rigor: She is an expert in organizational decision-making, accountability, and governance, and is newly learning the electric power sector. ALWAYS explain power-grid engineering, operational, and regulatory concepts clearly from first principles, and NEVER oversimplify organizational, institutional, or governance ideas.
- Scope: Transmission and bulk system operations (NOT generation engineering or retail distribution). Primary geographies: ERCOT (Texas — islanded, PUCT/Texas Legislature, Texas RE) and PJM (Pennsylvania/multi-state — FERC, ReliabilityFirst, PA PUC). Primary level of analysis: inter-organizational links (grid operator <-> transmission owners, generators/QSEs, neighboring RCs, large electricity users/data centers), then intra-utility unit links.
- Core Research Grant Question: As AI enters the handoffs between grid organizations, how does it change what crosses those handoffs and how the people there handle it?
- Theoretical Model: AI at the handoff -> Signals (measured as stated understandings of what is expected) -> Cognitive flexibility (Elaborating, Dimensionalizing, Integrating, Juxtaposing, Matching) -> Operational action (catch planted AI errors, escalate in time, calibrated reliance on AI).
- Boundary Knowledge Framework (Carlile): Transfer (syntactic) vs. Translate (semantic) vs. Transform (pragmatic). Working hypothesis: AI is strong at transferring, weaker at translating and transforming.
- Grant Objectives:
  * Obj 1: Map written procedures vs. actual actions & unwritten decision links in Winter Storm Uri (ERCOT, 2021) and Winter Storm Elliott (PJM, 2022).
  * Obj 2: Trace post-event accountability attribution across governance structures and current stated expectations at handoffs.
  * Obj 3: Test AI handoff variations (AI present/absent; centralized vs. individual GenAI; pre-combined recommendation vs. raw info; intra- vs. inter-org) in executive-education & operator scenario exercises with planted AI errors."""


# ---------------------------------------------------------------------------
# Storage Layer: Upstash Redis (Free Tier) -> Local JSON File Fallback
# ---------------------------------------------------------------------------

def _get_redis_credentials() -> Tuple[Optional[str], Optional[str]]:
    """Support Upstash Redis via UPSTASH_REDIS_REST_*, KV_REST_API_*, or any custom Vercel prefix."""
    pairs = [
        ("UPSTASH_REDIS_REST_URL", "UPSTASH_REDIS_REST_TOKEN"),
        ("KV_REST_API_URL", "KV_REST_API_TOKEN"),
    ]
    for url_key, tok_key in pairs:
        u = os.environ.get(url_key, "").strip()
        t = os.environ.get(tok_key, "").strip()
        if u and t:
            return u.rstrip("/"), t
    # Fallback: detect any custom-prefixed Vercel Upstash REST pair (*_REST_API_URL / *_REDIS_REST_URL)
    for k, v in os.environ.items():
        if not v:
            continue
        if k.endswith("_REST_API_URL"):
            tok = os.environ.get(k[: -len("_URL")] + "_TOKEN", "").strip()
            if tok:
                return v.strip().rstrip("/"), tok
        elif k.endswith("_REDIS_REST_URL"):
            tok = os.environ.get(k[: -len("_URL")] + "_TOKEN", "").strip()
            if tok:
                return v.strip().rstrip("/"), tok
    return None, None


def get_storage_mode() -> str:
    url, token = _get_redis_credentials()
    if url and token:
        return "upstash"
    if os.environ.get("VERCEL"):
        return "ephemeral"
    return "local"


def _local_store_path() -> str:
    if os.environ.get("VERCEL"):
        return "/tmp/shefali_hub_store.json"
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    return os.path.join(root, ".hub_state.json")


def _upstash_request(command: List[str]) -> Any:
    url, token = _get_redis_credentials()
    if not url or not token:
        raise RuntimeError("Redis credentials missing")
    req = urllib.request.Request(
        url,
        data=json.dumps(command).encode("utf-8"),
        headers={
            "Authorization": f"Bearer {token}",
            "Content-Type": "application/json",
        },
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=10) as resp:
        payload = json.loads(resp.read().decode("utf-8"))
        return payload.get("result")


def store_get(key: str, default: Any = None) -> Any:
    mode = get_storage_mode()
    if mode == "upstash":
        try:
            raw = _upstash_request(["GET", f"shefali_hub:{key}"])
            if raw is None:
                return default
            return json.loads(raw)
        except Exception:
            return default

    path = _local_store_path()
    if not os.path.exists(path):
        return default
    try:
        with open(path, "r", encoding="utf-8") as fh:
            data = json.load(fh)
        return data.get(key, default)
    except Exception:
        return default


def store_set(key: str, value: Any) -> bool:
    mode = get_storage_mode()
    if mode == "upstash":
        try:
            _upstash_request(["SET", f"shefali_hub:{key}", json.dumps(value)])
            return True
        except Exception:
            return False

    path = _local_store_path()
    data: Dict[str, Any] = {}
    if os.path.exists(path):
        try:
            with open(path, "r", encoding="utf-8") as fh:
                data = json.load(fh)
        except Exception:
            data = {}
    data[key] = value
    try:
        with open(path, "w", encoding="utf-8") as fh:
            json.dump(data, fh, indent=2)
        return True
    except OSError:
        return False


# ---------------------------------------------------------------------------
# Auth & HTTP Helpers
# ---------------------------------------------------------------------------

def is_passcode_required() -> bool:
    return bool(os.environ.get("HUB_PASSCODE", "").strip())


def check_passcode(headers: Any) -> bool:
    expected = os.environ.get("HUB_PASSCODE", "").strip()
    if not expected:
        return True
    provided = ""
    if headers is not None:
        provided = (headers.get("X-Hub-Passcode") or headers.get("x-hub-passcode") or "").strip()
    return hmac.compare_digest(provided, expected)


def send_json(handler: Any, status: int, payload: Dict[str, Any]) -> None:
    body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
    handler.send_response(status)
    handler.send_header("Content-Type", "application/json; charset=utf-8")
    handler.send_header("Content-Length", str(len(body)))
    handler.send_header("Cache-Control", "no-store, max-age=0")
    handler.end_headers()
    handler.wfile.write(body)


def read_json_body(handler: Any) -> Dict[str, Any]:
    length = int(handler.headers.get("Content-Length") or 0)
    if length <= 0:
        return {}
    raw = handler.rfile.read(length).decode("utf-8", errors="replace")
    if not raw.strip():
        return {}
    return json.loads(raw)


def _ai_provider() -> Optional[str]:
    if os.environ.get("ANTHROPIC_API_KEY", "").strip():
        return "anthropic"
    if os.environ.get("GEMINI_API_KEY", "").strip():
        return "gemini"
    return None


def system_status() -> Dict[str, Any]:
    provider = _ai_provider()
    model_name = (
        os.environ.get("ANTHROPIC_MODEL", "claude-sonnet-5-6")
        if provider == "anthropic"
        else os.environ.get("GEMINI_MODEL", "gemini-2.5-flash")
        if provider == "gemini"
        else "built-in-rule-engine"
    )
    return {
        "storageMode": get_storage_mode(),
        "aiConfigured": provider is not None,
        "aiProvider": provider,
        "passcodeRequired": is_passcode_required(),
        "model": model_name,
        "serverTime": datetime.datetime.now(datetime.timezone.utc).isoformat(),
    }


# ---------------------------------------------------------------------------
# AI Client: Anthropic Claude OR Free Google Gemini (Zero-Dependency)
# ---------------------------------------------------------------------------

def _call_gemini(
    prompt: str,
    system: str,
    max_tokens: int = 1600,
    temperature: float = 0.2,
) -> Tuple[Optional[str], Optional[str]]:
    api_key = os.environ.get("GEMINI_API_KEY", "").strip()
    if not api_key:
        return None, "GEMINI_API_KEY is not configured."

    candidates = [
        os.environ.get("GEMINI_MODEL", "gemini-2.5-flash"),
        "gemini-2.0-flash",
    ]
    last_err = "Unknown Gemini API error"
    for model in dict.fromkeys(m for m in candidates if m):
        url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={urllib.parse.quote(api_key)}"
        body = {
            "systemInstruction": {"parts": [{"text": system}]},
            "contents": [{"role": "user", "parts": [{"text": prompt}]}],
            "generationConfig": {
                "temperature": temperature,
                "maxOutputTokens": max_tokens,
            },
        }
        req = urllib.request.Request(
            url,
            data=json.dumps(body).encode("utf-8"),
            headers={"Content-Type": "application/json"},
            method="POST",
        )
        try:
            with urllib.request.urlopen(req, timeout=45) as resp:
                data = json.loads(resp.read().decode("utf-8"))
                parts = (
                    data.get("candidates", [{}])[0]
                    .get("content", {})
                    .get("parts", [])
                )
                text = "\n".join(p.get("text", "") for p in parts if p.get("text")).strip()
                if text:
                    return text, None
                last_err = "Empty response from Gemini."
        except urllib.error.HTTPError as exc:
            err_body = exc.read().decode("utf-8", errors="replace")
            last_err = f"HTTP {exc.code} ({model}): {err_body[:240]}"
            if exc.code in (400, 404):
                continue
            return None, last_err
        except Exception as exc:
            return None, str(exc)
    return None, last_err


def call_claude(
    prompt: str,
    system: str = SHEFALI_SYSTEM_PROMPT,
    fast: bool = False,
    max_tokens: int = 1600,
    temperature: float = 0.2,
) -> Tuple[Optional[str], Optional[str]]:
    """Call Anthropic Claude (or free Google Gemini if GEMINI_API_KEY is set)."""
    api_key = os.environ.get("ANTHROPIC_API_KEY", "").strip()
    if not api_key:
        if os.environ.get("GEMINI_API_KEY", "").strip():
            return _call_gemini(prompt, system=system, max_tokens=max_tokens, temperature=temperature)
        return None, "No live AI API key configured."

    if fast:
        candidates = [
            os.environ.get("ANTHROPIC_FAST_MODEL", "claude-haiku-5-5"),
            "claude-haiku-4-5-20251001",
            "claude-3-5-haiku-latest",
        ]
    else:
        candidates = [
            os.environ.get("ANTHROPIC_MODEL", "claude-sonnet-5-6"),
            "claude-sonnet-4-5-20250929",
            "claude-3-7-sonnet-latest",
        ]

    # Deduplicate preserving order
    models: List[str] = []
    for m in candidates:
        if m and m not in models:
            models.append(m)

    last_err = "Unknown Anthropic API error"
    for model in models:
        body = {
            "model": model,
            "max_tokens": max_tokens,
            "temperature": temperature,
            "system": system,
            "messages": [{"role": "user", "content": prompt}],
        }
        req = urllib.request.Request(
            "https://api.anthropic.com/v1/messages",
            data=json.dumps(body).encode("utf-8"),
            headers={
                "x-api-key": api_key,
                "anthropic-version": "2023-06-01",
                "content-type": "application/json",
            },
            method="POST",
        )
        try:
            with urllib.request.urlopen(req, timeout=45) as resp:
                data = json.loads(resp.read().decode("utf-8"))
                blocks = data.get("content", [])
                text = "\n".join(b.get("text", "") for b in blocks if b.get("type") == "text").strip()
                if text:
                    return text, None
                last_err = "Empty response from Claude."
        except urllib.error.HTTPError as exc:
            err_body = exc.read().decode("utf-8", errors="replace")
            last_err = f"HTTP {exc.code} ({model}): {err_body[:240]}"
            # Retry next model only if model not found / invalid model
            if exc.code in (400, 404) and "model" in err_body.lower():
                continue
            return None, last_err
        except Exception as exc:
            last_err = str(exc)
            return None, last_err

    return None, last_err


def extract_json_block(text: str) -> Any:
    """Parse JSON object/array from a Claude response (handles markdown code fences)."""
    cleaned = text.strip()
    fence = re.search(r"```(?:json)?\s*([\s\S]*?)```", cleaned)
    if fence:
        cleaned = fence.group(1).strip()
    try:
        return json.loads(cleaned)
    except json.JSONDecodeError:
        # Try locating outer { ... } or [ ... ]
        for open_ch, close_ch in (("{", "}"), ("[", "]")):
            start = cleaned.find(open_ch)
            end = cleaned.rfind(close_ch)
            if start != -1 and end > start:
                try:
                    return json.loads(cleaned[start : end + 1])
                except json.JSONDecodeError:
                    pass
    return None


# ---------------------------------------------------------------------------
# Live RSS News Aggregator + Deterministic Fallback + Claude Enrichment
# ---------------------------------------------------------------------------

RSS_FEEDS: List[Tuple[str, str, str]] = [
    # (Feed Label, Default Region, URL)
    ("PJM Inside Lines", "PJM", "https://insidelines.pjm.com/feed/"),
    ("T&D World", "National", "https://www.tdworld.com/__rss/website-scheduled-content.xml?input=%7B%22sectionAlias%22%3A%22home%22%7D"),
    ("Utility Dive", "National", "https://www.utilitydive.com/feeds/news/"),
    (
        "ERCOT & TX Grid Monitor",
        "ERCOT",
        "https://news.google.com/rss/search?q=(ERCOT+OR+%22Texas+PUC%22+OR+Oncor+OR+CenterPoint+OR+%22AEP+Texas%22)+(transmission+OR+AI+OR+%22large+load%22+OR+%22SB+6%22+OR+reliability+OR+emergency)&hl=en-US&gl=US&ceid=US:en",
    ),
    (
        "PJM & PA Grid Monitor",
        "PJM",
        "https://news.google.com/rss/search?q=(PJM+OR+PECO+OR+%22PPL+Electric%22+OR+%22Duquesne+Light%22+OR+FirstEnergy+OR+%22Pennsylvania+PUC%22)+(transmission+OR+AI+OR+%22data+center%22+OR+reliability+OR+emergency)&hl=en-US&gl=US&ceid=US:en",
    ),
    (
        "NERC, FERC & EPRI Grid AI Monitor",
        "National",
        "https://news.google.com/rss/search?q=(NERC+OR+FERC+OR+EPRI+OR+%22Texas+RE%22+OR+ReliabilityFirst+OR+%22Public+Power%22)+(%22AI%22+OR+%22data+center%22+OR+%22COM-002%22+OR+%22EOP-011%22+OR+%22SAFERai%22+OR+transmission+OR+grid+operations)&hl=en-US&gl=US&ceid=US:en",
    ),
]

RELEVANCE_KEYWORDS = [
    "ercot", "pjm", "nerc", "ferc", "epri", "texas re", "reliabilityfirst",
    "puct", "puc", "oncor", "centerpoint", "aep texas", "peco", "ppl", "duquesne", "firstenergy",
    "transmission", "control room", "reliability coordinator", "balancing authority",
    "load shed", "emergency", "data center", "large load", "sb 6", "computational load",
    "artificial intelligence", "ai ", " ai", "saferai", "hyperq", "cisa", "interconnection",
    "com-002", "eop-011", "eop-012", "per-005", "cip", "manual 13", "m-13", "m-37", "nogrr",
    "blackout", "winter storm", "uri", "elliott", "after-action", "hearing", "testimony", "board",
    "workforce", "operator", "training", "rate case", "resource adequacy"
]


def _strip_html(raw: str) -> str:
    text = re.sub(r"<[^>]+>", " ", raw or "")
    text = html.unescape(text)
    return re.sub(r"\s+", " ", text).strip()


def _parse_date(date_str: str) -> str:
    if not date_str:
        return datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%d")
    try:
        dt = email.utils.parsedate_to_datetime(date_str)
        return dt.strftime("%Y-%m-%d")
    except Exception:
        m = re.search(r"(\d{4}-\d{2}-\d{2})", date_str)
        if m:
            return m.group(1)
        return datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%d")


def _infer_region(text: str, default_region: str) -> str:
    low = text.lower()
    has_ercot = any(k in low for k in ("ercot", "texas", "puct", "oncor", "centerpoint", "aep texas", "sb 6", "nogrr"))
    has_pjm = any(k in low for k in ("pjm", "pennsylvania", "peco", "ppl", "duquesne", "firstenergy", "reliabilityfirst", "m-13", "m-37"))
    if has_ercot and has_pjm:
        return "ERCOT & PJM"
    if has_ercot:
        return "ERCOT"
    if has_pjm:
        return "PJM"
    return default_region


def _infer_flags_heuristic(text: str) -> List[str]:
    low = text.lower()
    flags: List[str] = []
    if any(k in low for k in ("coordination", "handoff", "interconnection", "curtail", "load shed", "seams", "gas-electric", "transmission owner", "data center", "large load", "sb 6", "emergency")):
        flags.append("handoffs")
    if any(k in low for k in ("standard", "compliance", "mandate", "rule", "order", "responsibility", "accountability", "penalty", "audit", "eop-011", "com-002", "board", "puc", "ferc")):
        flags.append("expectations")
    if any(k in low for k in ("forecast", "communication", "dispute", "cost allocation", "co-location", "protocol", "manual", "conflict", "negotiation")):
        flags.append("boundary-knowledge")
    if any(k in low for k in ("artificial intelligence", " ai ", "ai-", "machine learning", "saferai", "hyperq", "generative ai", "copilot", "automation", "cisa")):
        flags.append("ai-ops")
    if any(k in low for k in ("hearing", "testimony", "transcript", "webcast", "report", "inquiry", "after-action", "docket", "workshop", "board meeting", "nogrr")):
        flags.append("public-records")
    return flags or ["handoffs"]


def _relevance_score(text: str) -> int:
    low = text.lower()
    score = 0
    for kw in RELEVANCE_KEYWORDS:
        if kw in low:
            score += 2 if kw in ("ercot", "pjm", "nerc", "epri", "sb 6", "ai ", "saferai", "hyperq", "data center", "transmission", "control room") else 1
    return score


def fetch_raw_rss_items(limit: int = 16) -> Tuple[List[Dict[str, Any]], List[str]]:
    """Fetch and score live RSS items across Shefali's target power-grid sources."""
    ctx = ssl.create_default_context()
    items: List[Dict[str, Any]] = []
    errors: List[str] = []
    seen_keys = set()

    for feed_label, default_region, url in RSS_FEEDS:
        try:
            req = urllib.request.Request(
                url,
                headers={"User-Agent": "ShefaliGridLearningHub/1.0 (+https://vercel.app)"},
            )
            with urllib.request.urlopen(req, timeout=10, context=ctx) as resp:
                xml_bytes = resp.read()
            root = ET.fromstring(xml_bytes)
            entries = root.findall(".//item")
            if not entries:
                # Atom feed fallback
                entries = root.findall(".//{http://www.w3.org/2005/Atom}entry")

            for entry in entries[:12]:
                title = _strip_html(
                    entry.findtext("title")
                    or entry.findtext("{http://www.w3.org/2005/Atom}title")
                    or ""
                )
                link = (
                    entry.findtext("link")
                    or ""
                ).strip()
                if not link:
                    link_el = entry.find("{http://www.w3.org/2005/Atom}link")
                    if link_el is not None:
                        link = (link_el.attrib.get("href") or "").strip()
                desc = _strip_html(
                    entry.findtext("description")
                    or entry.findtext("{http://www.w3.org/2005/Atom}summary")
                    or ""
                )
                pub = (
                    entry.findtext("pubDate")
                    or entry.findtext("{http://www.w3.org/2005/Atom}updated")
                    or ""
                )
                source_el = entry.find("source")
                source_name = _strip_html(source_el.text) if source_el is not None and source_el.text else feed_label

                if not title or not link:
                    continue
                norm = re.sub(r"[^a-z0-9]+", "", title.lower())[:64]
                if norm in seen_keys:
                    continue
                combined = f"{title} {desc}"
                score = _relevance_score(combined)
                if score < 2:
                    continue
                seen_keys.add(norm)
                item_id = "rss-" + hashlib.sha1(norm.encode("utf-8")).hexdigest()[:12]
                items.append({
                    "id": item_id,
                    "title": title,
                    "source": source_name,
                    "region": _infer_region(combined, default_region),
                    "publishedAt": _parse_date(pub),
                    "url": link,
                    "rawSnippet": desc[:420],
                    "score": score,
                })
        except Exception as exc:
            errors.append(f"{feed_label}: {exc}")

    items.sort(key=lambda x: (x["publishedAt"], x["score"]), reverse=True)
    return items[:limit], errors


def enrich_news_with_claude(raw_items: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
    """Use Claude to write 2-3 sentence summaries, 1-line why-it-matters, and 5 signal flags."""
    if not raw_items:
        return []

    compact = [
        {
            "id": it["id"],
            "title": it["title"],
            "source": it["source"],
            "region": it["region"],
            "publishedAt": it["publishedAt"],
            "snippet": it.get("rawSnippet", ""),
        }
        for it in raw_items
    ]

    prompt = f"""Analyze these power-grid news items for Shefali Patil's learning and research hub.
For EACH item, return a JSON array of objects with exact keys:
- "id": exact id from input
- "summary": 2-3 crisp sentences explaining what happened from first principles (no unexplained grid jargon)
- "whyItMatters": 1 sharp sentence explaining why it matters for her 5-year grant (AI at grid handoffs, ERCOT vs PJM), McCombs/Wharton executive education, or scholarly writing
- "region": one of "ERCOT", "PJM", "ERCOT & PJM", or "National"
- "flags": array containing any matching IDs from ["handoffs", "expectations", "boundary-knowledge", "ai-ops", "public-records"]
  * "handoffs" = inter-organizational handoffs between grid operator, transmission owners, generators, neighboring RCs, or large loads
  * "expectations" = what people/orgs state is expected of them, accountability shifts, regulatory mandates
  * "boundary-knowledge" = transferring, translating, or transforming information across organizational boundaries
  * "ai-ops" = AI tools, AI governance, or automation entering grid operations/planning
  * "public-records" = hearings, testimony, transcripts, FERC/NERC reports, board webcasts, or filings she could empirically code

Return ONLY valid JSON array. Input items:
{json.dumps(compact, ensure_ascii=False)}"""

    text, _err = call_claude(prompt, fast=True, max_tokens=2600, temperature=0.15)
    enriched_map: Dict[str, Dict[str, Any]] = {}
    if text:
        parsed = extract_json_block(text)
        if isinstance(parsed, list):
            for entry in parsed:
                if isinstance(entry, dict) and entry.get("id"):
                    enriched_map[entry["id"]] = entry

    results: List[Dict[str, Any]] = []
    valid_flags = {"handoffs", "expectations", "boundary-knowledge", "ai-ops", "public-records"}
    for it in raw_items:
        ai = enriched_map.get(it["id"])
        if ai:
            flags = [f for f in (ai.get("flags") or []) if f in valid_flags]
            results.append({
                "id": it["id"],
                "title": it["title"],
                "source": it["source"],
                "region": ai.get("region") or it["region"],
                "publishedAt": it["publishedAt"],
                "url": it["url"],
                "summary": ai.get("summary") or it.get("rawSnippet") or it["title"],
                "whyItMatters": ai.get("whyItMatters") or "Track for potential boundary-spanning and governance implications in ERCOT/PJM operations.",
                "flags": flags or _infer_flags_heuristic(it["title"] + " " + it.get("rawSnippet", "")),
                "aiGenerated": True,
            })
        else:
            snippet = it.get("rawSnippet") or f"Recent development reported by {it['source']} affecting {it['region']} bulk power operations and governance."
            flags = _infer_flags_heuristic(it["title"] + " " + snippet)
            results.append({
                "id": it["id"],
                "title": it["title"],
                "source": it["source"],
                "region": it["region"],
                "publishedAt": it["publishedAt"],
                "url": it["url"],
                "summary": snippet,
                "whyItMatters": _infer_why_it_matters(it["title"], it["region"], flags, it["source"]),
                "flags": flags,
                "aiGenerated": False,
            })
    return results


def _infer_why_it_matters(title: str, region: str, flags: List[str], source: str) -> str:
    low = title.lower()
    if "ai-ops" in flags:
        return f"Directly tracks AI tools or governance entering {region} grid operations—relevant to Objective 3 handoff experiments and Wharton Accountable AI Lab framing."
    if "public-records" in flags:
        return f"Potential primary-source record ({source}) capturing stated expectations or inter-organizational coordination dynamics for Objectives 1 & 2."
    if any(k in low for k in ("data center", "large load", "sb 6", "co-location", "interconnection")):
        return f"Highlights the emerging {region} boundary between grid operators, utilities, and hyperscale loads—high-relevance material for McCombs & Wharton exec-ed cases."
    if "expectations" in flags:
        return f"Signals shifting regulatory or compliance expectations in {region}—useful for tracing how formal accountability structures shape stated operator expectations (Objective 2)."
    if "boundary-knowledge" in flags:
        return f"Illustrates semantic translation or pragmatic conflict across {region} organizational boundaries—aligns with your Transfer vs. Translate/Transform hypothesis."
    return f"Relevant to inter-organizational coordination and transmission operations in {region}; worth tracking for handoff case studies and executive education."


def _build_heuristic_digest(news_items: List[Dict[str, Any]], week_label: str, today: datetime.datetime) -> Dict[str, Any]:
    """Generate a clean, structured weekly synthesis directly from the latest RSS items without requiring an external LLM key."""
    ercot_items = [n for n in news_items if "ERCOT" in (n.get("region") or "")]
    pjm_items = [n for n in news_items if "PJM" in (n.get("region") or "")]
    ai_items = [n for n in news_items if "ai-ops" in (n.get("flags") or [])]
    record_items = [n for n in news_items if "public-records" in (n.get("flags") or [])]

    lead = (ai_items or ercot_items or pjm_items or news_items)[0]
    lead_region = lead.get("region") or "ERCOT / PJM"

    overview = (
        f"Across {len(news_items)} tracked developments this cycle ({len(ercot_items)} ERCOT/Texas, "
        f"{len(pjm_items)} PJM/Pennsylvania, and {len(ai_items)} AI-in-operations signals), the central "
        f"operational pressure remains coordinating bulk reliability across organizational boundaries—"
        f"highlighted by \"{lead.get('title', 'recent grid governance actions')}\" ({lead.get('source', 'industry monitor')}). "
        f"Review the flagged items below to spot new public records, shifting role expectations, and emerging exec-ed vignettes."
    )

    takeaways: List[str] = []
    if ercot_items:
        takeaways.append(f"ERCOT / Texas watch: {ercot_items[0]['title']} ({ercot_items[0].get('source', 'ERCOT')}).")
    if pjm_items:
        takeaways.append(f"PJM / Pennsylvania watch: {pjm_items[0]['title']} ({pjm_items[0].get('source', 'PJM')}).")
    if ai_items:
        takeaways.append(f"AI & OT governance: {ai_items[0]['title']} — inspect where human-in-the-loop authority crosses organizational lines.")
    if record_items and len(takeaways) < 3:
        takeaways.append(f"New public record / archive lead: {record_items[0]['title']}.")
    while len(takeaways) < 3 and len(news_items) > len(takeaways):
        nxt = news_items[len(takeaways)]
        takeaways.append(f"{nxt.get('region', 'Grid')} signal: {nxt['title']}.")

    setting = (
        "ERCOT EEA / Nodal Operating Guide real-time coordination (Texas)"
        if "ERCOT" in lead_region
        else "PJM Manual M-13 / M-37 reliability coordination (Pennsylvania & Eastern Interconnect)"
    )

    return {
        "weekOf": week_label,
        "generatedAt": today.isoformat(),
        "aiGenerated": False,
        "overview": overview,
        "keyTakeaways": takeaways[:3],
        "execEdCase": {
            "title": f"Boundary Stress-Test: {lead.get('title', 'Grid Handoff Decision')[:68]}",
            "setting": setting,
            "protagonists": "ISO/RTO Shift Supervisor, Utility Transmission Operator (TOP) Control Room Lead, and Large-Load / Generation Counterparty.",
            "scenario": (
                f"Anchored in this week's headline — \"{lead.get('title')}\" — an automated advisory tool surfaces a pre-packaged operational recommendation "
                f"under tight time pressure across the ISO-to-utility boundary. While the summary looks syntactically clean, a subtle assumption mismatch "
                f"(unverified local substation constraint or upstream fuel/curtailment lag) sits inside the recommendation, testing whether boundary-spanners "
                f"interrogate the handoff or defer silently to the tool."
            ),
            "discussionQuestion": (
                "When an institutional recommendation arrives pre-combined across an organizational boundary during a fast-moving event, "
                "what formal and informal signals determine whether leaders elaborate and challenge it—or execute without escalation?"
            ),
            "cognitiveFlexibilityPrompts": [
                "Elaborating: Which hidden operational or regulatory assumptions behind the headline do participants unpack first?",
                "Dimensionalizing: Do executives separate real-time reliability risk, compliance exposure, and counterparty commercial incentives?",
                "Juxtaposing: How do participants hold conflicting ERCOT/PJM and utility perspectives together before choosing an escalation path?",
            ],
            "grantVariationFit": "Objective 3 Fit: Pre-Combined Recommendation vs. Raw Inputs × Inter-Organizational Handoff.",
        },
    }


def generate_weekly_digest(news_items: List[Dict[str, Any]]) -> Tuple[Optional[Dict[str, Any]], Optional[str]]:
    """Synthesize a weekly digest + 1 Exec-Ed handoff discussion question/case using Claude."""
    today = datetime.datetime.now(datetime.timezone.utc)
    week_label = f"Week of {today.strftime('%B %d, %Y')}"
    sample = [
        {
            "title": n.get("title"),
            "source": n.get("source"),
            "region": n.get("region"),
            "publishedAt": n.get("publishedAt"),
            "summary": n.get("summary"),
            "flags": n.get("flags"),
        }
        for n in news_items[:12]
    ]

    prompt = f"""Based on these recent power-grid developments, synthesize a Weekly Intelligence Digest and ONE Executive-Education Handoff Scenario / Discussion Question for Shefali Patil (for Texas McCombs & Wharton exec ed and her 5-year grant).

Return ONLY a valid JSON object with these exact keys:
{{
  "weekOf": "{week_label}",
  "overview": "One crisp 3-4 sentence executive synthesis highlighting cross-cutting patterns in ERCOT, PJM, NERC, EPRI, or AI governance.",
  "keyTakeaways": ["3 concise bullet takeaways connecting the week's news to handoffs, stated expectations, or public-record opportunities."],
  "execEdCase": {{
    "title": "Compelling 6-10 word case title",
    "setting": "Specific ERCOT or PJM operational context (with real standard/manual reference like EEA, M-13, COM-002, or SB 6)",
    "protagonists": "Exact boundary-spanning roles on both sides of the handoff",
    "scenario": "4-5 sentence realistic handoff vignette anchored in this week's news, featuring an AI tool and a plausible planted error or translation/transformation tension",
    "discussionQuestion": "One sharp, seminar-ready discussion question for senior utility/RTO executives",
    "cognitiveFlexibilityPrompts": [
      "Elaborating: ...",
      "Dimensionalizing: ...",
      "Juxtaposing: ..."
    ],
    "grantVariationFit": "Which Objective 3 variation(s) this case tests (e.g., Pre-Combined vs Raw x Inter-Org Handoff)"
  }}
}}

Recent news items:
{json.dumps(sample, ensure_ascii=False)}"""

    text, err = call_claude(prompt, fast=False, max_tokens=1800, temperature=0.35)
    if err or not text:
        return _build_heuristic_digest(news_items, week_label, today), None
    parsed = extract_json_block(text)
    if not isinstance(parsed, dict) or not parsed.get("execEdCase"):
        return _build_heuristic_digest(news_items, week_label, today), None
    parsed["generatedAt"] = today.isoformat()
    parsed["aiGenerated"] = True
    return parsed, None
