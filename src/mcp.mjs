import fs from "node:fs";
import readline from "node:readline";
import { parseHarJson } from "./core.mjs";

const TOOLS = [
  {
    name: "har_extract_apis",
    description: "Use this ONLY when extracting deduplicated, secret-redacted JSON API endpoints and cURL stubs from a local Chrome DevTools .har file; do NOT use for live browser capture.",
    inputSchema: { type: "object", properties: { har_path: { type: "string", description: "Local path to exported .har JSON file." } }, required: ["har_path"] },
  },
];

function send(msg) { process.stdout.write(JSON.stringify(msg) + "\n"); }

export function startMcpServer() {
  const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
  rl.on("line", (line) => {
    if (!line.trim()) return;
    let req; try { req = JSON.parse(line); } catch { return; }
    const { id, method, params = {} } = req;
    try {
      if (method === "initialize") send({ jsonrpc: "2.0", id, result: { protocolVersion: params.protocolVersion || "2024-11-05", capabilities: { tools: {} }, serverInfo: { name: "har2mcp", version: "0.1.0" } } });
      else if (method === "notifications/initialized") return;
      else if (method === "tools/list") send({ jsonrpc: "2.0", id, result: { tools: TOOLS } });
      else if (method === "tools/call") {
        const a = params.arguments || {};
        const out = parseHarJson(JSON.parse(fs.readFileSync(a.har_path, "utf-8")));
        send({ jsonrpc: "2.0", id, result: { content: [{ type: "text", text: JSON.stringify(out, null, 2) }] } });
      } else if (id !== undefined) send({ jsonrpc: "2.0", id, error: { code: -32601, message: `Method not found: ${method}` } });
    } catch (err) {
      if (id !== undefined) send({ jsonrpc: "2.0", id, error: { code: -32000, message: String(err?.message || err) } });
    }
  });
}
