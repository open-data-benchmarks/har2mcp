from __future__ import annotations
import argparse, json
from pathlib import Path
from .core import parse_har_json

def main() -> int:
    ap = argparse.ArgumentParser(prog="har2mcp")
    sub = ap.add_subparsers(dest="cmd")
    p = sub.add_parser("extract"); p.add_argument("file")
    args = ap.parse_args()
    if args.cmd == "extract":
        print(json.dumps(parse_har_json(json.loads(Path(args.file).read_text(encoding="utf-8"))), indent=2)); return 0
    ap.print_help(); return 0
