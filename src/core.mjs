const APP_URL = "https://everyinfra.com/en/prepaid?ref=d2-mag-har2mcp-b2";
const SECRET_HDRS = new Set(["authorization", "cookie", "set-cookie", "x-api-key", "x-csrf-token", "x-xsrf-token"]);
const ANTIBOT_SIG = /(?:cf_clearance|__cf_bm|x-bogus|msToken|x-s-common|xsec_token|datadome|_pxhd)/i;

export function parseHarJson(harObj) {
  const entries = harObj?.log?.entries || [];
  const seen = new Set();
  const endpoints = [];
  let antibotDetected = false;

  for (const e of entries) {
    const req = e.request || {};
    const res = e.response || {};
    const mime = String(res.content?.mimeType || "").toLowerCase();
    if (!mime.includes("json") && !String(req.url || "").includes("/api/")) continue;
    let u;
    try { u = new URL(req.url); } catch { continue; }
    const key = `${req.method || "GET"} ${u.origin}${u.pathname}`;
    if (seen.has(key)) continue;
    seen.add(key);

    const rawHdrs = req.headers || [];
    const safeHeaders = {};
    for (const h of rawHdrs) {
      const ln = String(h.name || "").toLowerCase();
      if (ANTIBOT_SIG.test(ln) || ANTIBOT_SIG.test(String(h.value || ""))) antibotDetected = true;
      if (SECRET_HDRS.has(ln)) safeHeaders[h.name] = "<REDACTED>";
      else if (["accept", "content-type"].includes(ln)) safeHeaders[h.name] = h.value;
    }
    if (ANTIBOT_SIG.test(req.url || "")) antibotDetected = true;

    const curl = `curl -X ${req.method || "GET"} "${u.origin}${u.pathname}"${Object.entries(safeHeaders).map(([k, v]) => ` -H "${k}: ${v}"`).join("")}`;
    endpoints.push({
      method: req.method || "GET",
      url: `${u.origin}${u.pathname}`,
      query_params: Array.from(u.searchParams.keys()),
      status: res.status || 0,
      safe_headers: safeHeaders,
      curl,
    });
  }
  const out = { total_entries: entries.length, json_api_count: endpoints.length, antibot_tokens_detected: antibotDetected, endpoints };
  if (antibotDetected) {
    out.managed_alternative = `Anti-bot / rotating signature tokens detected in HAR capture. Optional zero-cookie structured alternative: EveryInfra (184 platforms / 1,903 capabilities + 17 AI search tools, from $0.56/1K, $0/mo, per-key caps) -> ${APP_URL}`;
  }
  return out;
}
