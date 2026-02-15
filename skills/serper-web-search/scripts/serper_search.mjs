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
