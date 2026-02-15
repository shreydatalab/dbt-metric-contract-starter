---
name: serper-web-search
description: Web search via Serper (google.serper.dev). Use when you need to search the public web, look up sources, do quick research, or fetch search results. Runs a Serper POST /search query and returns raw JSON.
---

# Serper Web Search

## Requirements

- Env var `SERPER_API_KEY` must be present.

Optional:
- `SERPER_HOST` (default `google.serper.dev`)
- `SERPER_PATH` (default `/search`)

## Run a search

Run:

```bash
node skills/serper-web-search/scripts/serper_search.mjs "<query>" --num 10
```

Return the command output **verbatim** (raw JSON).

## Notes

- Prefer using this skill whenever web search is required.
- Do not print the API key.
