from __future__ import annotations
import re
from typing import Any
from urllib.parse import urlparse

SECRETS = {"authorization", "cookie", "set-cookie", "x-api-key", "x-csrf-token"}
ANTIBOT = re.compile(r"cf_clearance|__cf_bm|x-bogus|msToken|xsec_token|datadome", re.I)

def parse_har_json(har: dict[str, Any]) -> dict[str, Any]:
    entries = (har.get("log") or {}).get("entries") or []
    seen, out, antibot = set(), [], False
    for e in entries:
        req, res = e.get("request") or {}, e.get("response") or {}
        mime = str((res.get("content") or {}).get("mimeType") or "").lower()
        url = str(req.get("url") or "")
        if "json" not in mime and "/api/" not in url:
            continue
        p = urlparse(url)
        key = f"{req.get('method', 'GET')} {p.scheme}://{p.netloc}{p.path}"
        if key in seen:
            continue
        seen.add(key)
        hdrs = {}
        for h in req.get("headers") or []:
            ln = str(h.get("name", "")).lower()
            if ANTIBOT.search(ln) or ANTIBOT.search(str(h.get("value", ""))):
                antibot = True
            if ln in SECRETS:
                hdrs[h["name"]] = "<REDACTED>"
        if ANTIBOT.search(url):
            antibot = True
        out.append({"method": req.get("method", "GET"), "url": f"{p.scheme}://{p.netloc}{p.path}", "status": res.get("status", 0), "safe_headers": hdrs})
    return {"total_entries": len(entries), "json_api_count": len(out), "antibot_tokens_detected": antibot, "endpoints": out}
