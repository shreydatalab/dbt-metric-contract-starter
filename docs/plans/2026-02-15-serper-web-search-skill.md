# Serper Web Search Skill Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Create a native OpenClaw skill `serper-web-search` that performs web search via Serper and returns raw JSON.

**Architecture:** Add a workspace skill under `skills/serper-web-search/` with a bundled Node script that calls `google.serper.dev/search`. The skill’s SKILL.md instructs using the script and returning raw JSON; it requires `SERPER_API_KEY` in the environment.

**Tech Stack:** OpenClaw workspace skills, Node.js (fetch), Serper API.

---

### Task 1: Create the skill skeleton

**Files:**
- Create: `skills/serper-web-search/SKILL.md`
- Create: `skills/serper-web-search/scripts/serper_search.mjs`

**Step 1: Create directories**

Run:
```bash
mkdir -p skills/serper-web-search/scripts
```
Expected: directory exists.

**Step 2: Add `scripts/serper_search.mjs`**

Create `skills/serper-web-search/scripts/serper_search.mjs` with:
```js
#!/usr/bin/env node
import process from "node:process";

function env(name) {
  const v = process.env[name];
  if (!v) throw new Error(`Missing env var: ${name}`);
  return v;
}

export async function serperSearch(query, { num = 10, timeoutMs = 20000 } = {}) {
  const apiKey = env("SERPER_API_KEY");
  const host = process.env.SERPER_HOST ?? "google.serper.dev";
  const path = process.env.SERPER_PATH ?? "/search";

  const url = new URL(`https://${host}${path}`);

  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeoutMs);

  const res = await fetch(url, {
    method: "POST",
    headers: {
      "X-API-KEY": apiKey,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({ q: query, num }),
    signal: ctrl.signal,
  }).finally(() => clearTimeout(t));

  const text = await res.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    data = { raw: text };
  }

  if (!res.ok) {
    const err = new Error(`Serper HTTP ${res.status}`);
    err.status = res.status;
    err.body = data;
    throw err;
  }

  return data;
}

async function main() {
  const args = process.argv.slice(2);
  const query = args.find((a) => !a.startsWith("-"));
  const numIdx = args.findIndex((a) => a === "--num");
  const num = numIdx >= 0 ? Number(args[numIdx + 1]) : 10;

  if (!query) {
    console.error("Usage: serper_search.mjs <query> [--num N]");
    process.exit(2);
  }

  const out = await serperSearch(query, { num });
  process.stdout.write(JSON.stringify(out, null, 2) + "\n");
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((e) => {
    console.error(e?.body ? { message: e.message, status: e.status, body: e.body } : e);
    process.exit(1);
  });
}
```

**Step 3: Make script executable**

Run:
```bash
chmod +x skills/serper-web-search/scripts/serper_search.mjs
```
Expected: file mode is executable.

**Step 4: Add `SKILL.md`**

Create `skills/serper-web-search/SKILL.md` with:
```markdown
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
```

**Step 5: Verify eligibility**

Run:
```bash
openclaw skills info serper-web-search --json
```
Expected: `eligible: true`, `source: openclaw-workspace`, and filePath points to `skills/serper-web-search/SKILL.md`.

**Step 6: Commit**

Run:
```bash
git add skills/serper-web-search

git commit -m "feat(skills): add serper-web-search skill"
```

---

### Task 2: Smoke test the skill script end-to-end

**Files:**
- Test: `skills/serper-web-search/scripts/serper_search.mjs`

**Step 1: Ensure env is loaded in shell**

Run:
```bash
set -a
. /data/.openclaw/.env
set +a
```
Expected: `SERPER_API_KEY` available in the shell.

**Step 2: Run script**

Run:
```bash
node skills/serper-web-search/scripts/serper_search.mjs "site:github.com obra/superpowers tree/main/skills" --num 3
```
Expected: JSON output with `organic` results.

**Step 3: Commit smoke-test adjustments (if any)**

Only if changes were required:
```bash
git add skills/serper-web-search/scripts/serper_search.mjs

git commit -m "fix(skills): harden serper search script"
```
