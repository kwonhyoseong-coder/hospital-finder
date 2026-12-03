import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { readdir, readFile } from "node:fs/promises";
import { join, relative } from "node:path";
import { test } from "vitest";

async function files(root) {
  const found = [];
  for (const entry of await readdir(root, { withFileTypes: true })) {
    const path = join(root, entry.name);
    if (entry.isDirectory()) found.push(...(await files(path)));
    else if (entry.isFile()) found.push(path);
  }
  return found;
}

test("public package has a closed static-only command surface", () => {
  const pkg = JSON.parse(readFileSync("package.json", "utf8"));
  assert.deepEqual(Object.keys(pkg.scripts).sort(), [
    "build",
    "dev",
    "format:check",
    "lint",
    "start",
    "test",
    "typecheck",
  ]);
  assert.equal(pkg.private, true);
  assert.equal(pkg.scripts.start, "node scripts/static-server.mjs");
  assert.equal(
    readFileSync("next.config.ts", "utf8").includes('output: "export"'),
    true,
  );
});

test("dormant server, API, map, operations and secret-bearing paths are absent", async () => {
  const forbidden = [
    "src/app/api",
    "src/lib/supabase/server.ts",
    "src/features/hospital-search/openapi.ts",
    "src/features/hospital-search/map",
    "src/features/hospital-detail/hospital-detail-map.tsx",
    "supabase",
    ".github",
    "scripts/hospital-etl",
  ];
  for (const path of forbidden) assert.equal(existsSync(path), false, path);

  const scanned = (await files("src"))
    .filter((path) => /\.(?:ts|tsx)$/u.test(path))
    .map((path) => `${relative(".", path)}\n${readFileSync(path, "utf8")}`)
    .join("\n");
  for (const token of [
    ["SUPABASE", "SERVICE", "ROLE", "KEY"].join("_"),
    ["HIRA", "SERVICE", "KEY"].join("_"),
    ["NEXT", "PUBLIC", "NAVER", "MAP", "CLIENT", "ID"].join("_"),
    ["oapi", "map", "naver", "com"].join("."),
  ])
    assert.equal(scanned.includes(token), false, token);
});

test("public documentation describes browser RPCs rather than removed API routes", async () => {
  const api = await readFile("docs/api.md", "utf8");
  assert.equal(api.includes("search_hospitals"), true);
  assert.equal(api.includes("/hospital?id=<uuid>"), true);
  assert.equal(api.includes("GET /api/"), false);
});
