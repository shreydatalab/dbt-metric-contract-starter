#!/usr/bin/env python3
"""Serper web-search wrapper (Python).

- Reads SERPER_API_KEY from environment.
- Sends POST https://google.serper.dev/search with JSON {q, num}.
- Prints JSON response to stdout.

Usage:
  python serpent_search.py "your query" --num 5
"""

from __future__ import annotations

import argparse
import json
import os
import sys
import urllib.parse
import urllib.request


def _env(name: str) -> str:
    v = os.getenv(name)
    if not v:
        raise SystemExit(f"Missing env var: {name}")
    return v


def serper_search(query: str, num: int = 5, *, timeout: float = 20.0) -> dict:
    """Call Serper POST /search."""

    api_key = _env("SERPER_API_KEY")
    host = os.getenv("SERPER_HOST", "google.serper.dev")
    path = os.getenv("SERPER_PATH", "/search")

    url = f"https://{host}{path}"

    payload = json.dumps({"q": query, "num": num}).encode("utf-8")

    req = urllib.request.Request(url, data=payload, method="POST")
    req.add_header("X-API-KEY", api_key)
    req.add_header("Content-Type", "application/json")
    req.add_header("Accept", "application/json")

    with urllib.request.urlopen(req, timeout=timeout) as resp:
        body = resp.read().decode("utf-8", errors="replace")
        try:
            return json.loads(body)
        except json.JSONDecodeError:
            return {"raw": body}


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("query")
    ap.add_argument("--num", type=int, default=5)
    args = ap.parse_args()

    out = serper_search(args.query, num=args.num)
    json.dump(out, sys.stdout, ensure_ascii=False, indent=2)
    sys.stdout.write("\n")


if __name__ == "__main__":
    main()
