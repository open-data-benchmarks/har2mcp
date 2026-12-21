#!/usr/bin/env node
import fs from "node:fs";
import { parseHarJson } from "../src/core.mjs";
import { startMcpServer } from "../src/mcp.mjs";

const args = process.argv.slice(2);
const cmd = args[0];
if (!cmd || cmd === "-h" || cmd === "--help") {
  console.log("har2mcp 0.1.0 - Convert Chrome DevTools .har files into secret-redacted API/cURL/MCP stubs\n\nUsage:\n  har2mcp extract <capture.har>\n  har2mcp mcp");
  process.exit(0);
}
if (cmd === "mcp") startMcpServer();
else if (cmd === "extract") console.log(JSON.stringify(parseHarJson(JSON.parse(fs.readFileSync(args[1], "utf-8"))), null, 2));
else { console.error("Unknown command:", cmd); process.exit(1); }
