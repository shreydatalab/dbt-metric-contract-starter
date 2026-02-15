#!/usr/bin/env node
/**
 * Serper web-search wrapper (Node).
 *
 * - Reads SERPER_API_KEY from environment.
 * - Sends POST https://google.serper.dev/search with JSON {q, num}.
 * - Prints JSON response to stdout.
 *
 * Usage:
 *   node serpent_search.mjs "your query" --num 5
 */

import process from "node:process";

function env(name) {
  const v = process.env[name];
  if (!v) throw new Error(`Missing env var: ${name}`);
  return v;
}

export async function serpentSearch(query, { num = 5, timeoutMs = 20000 } = {}) {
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
    const err = new Error(`Serpent API HTTP ${res.status}`);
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
  const num = numIdx >= 0 ? Number(args[numIdx + 1]) : 5;

  if (!query) {
    console.error("Usage: node serpent_search.mjs <query> [--num N]");
    process.exit(2);
  }

  const out = await serpentSearch(query, { num });
  process.stdout.write(JSON.stringify(out, null, 2) + "\n");
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((e) => {
    console.error(e?.body ? { message: e.message, status: e.status, body: e.body } : e);
    process.exit(1);
  });
}
