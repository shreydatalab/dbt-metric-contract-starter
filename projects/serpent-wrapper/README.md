# Serper (serper.dev) Search Wrapper

Small CLI + library wrapper for the **Serper** API (`google.serper.dev`).

## Environment

- `SERPER_API_KEY` (required)
- `SERPER_HOST` (optional, default: `google.serper.dev`)
- `SERPER_PATH` (optional, default: `/search`)

## Python

```bash
export SERPER_API_KEY=...
python serpent_search.py "openclaw gateway config" --num 5
```

## Node

```bash
export SERPER_API_KEY=...
node serpent_search.mjs "openclaw pairing" --num 5
```

## Request shape (matches Serper docs)

- `POST https://google.serper.dev/search`
- Headers:
  - `X-API-KEY: $SERPER_API_KEY`
  - `Content-Type: application/json`
- JSON body:
  - `{ "q": "...", "num": 5 }`

The wrapper prints the raw Serper JSON.
