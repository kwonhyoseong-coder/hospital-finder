import assert from "node:assert/strict";
import { mkdtemp, mkdir, rm, symlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "vitest";

import { resolveStaticRequest } from "../../scripts/static-server.mjs";

test("static server resolves routes and rejects traversal", async () => {
  const fixture = await mkdtemp(join(tmpdir(), "hospital-public-static-"));
  const root = join(fixture, "served");
  try {
    await mkdir(root);
    await writeFile(join(root, "index.html"), "home");
    await writeFile(join(root, "hospital.html"), "detail");
    assert.equal(resolveStaticRequest(root, "/"), join(root, "index.html"));
    assert.equal(
      resolveStaticRequest(root, "/hospital?id=x"),
      join(root, "hospital.html"),
    );
    assert.equal(resolveStaticRequest(root, "/../outside.txt"), null);
    assert.equal(resolveStaticRequest(root, "/%2e%2e/outside.txt"), null);
    assert.equal(resolveStaticRequest(root, "/..%5coutside.txt"), null);
  } finally {
    await rm(fixture, { recursive: true, force: true });
  }
});

test("static server rejects linked files when the platform permits creating one", async () => {
  const fixture = await mkdtemp(join(tmpdir(), "hospital-public-linked-"));
  const root = join(fixture, "served");
  try {
    await mkdir(root);
    const outside = join(fixture, "outside.txt");
    await writeFile(outside, "outside");
    try {
      await symlink(outside, join(root, "linked.html"), "file");
    } catch (error) {
      if (
        error &&
        typeof error === "object" &&
        "code" in error &&
        error.code === "EPERM"
      ) {
        return;
      }
      throw error;
    }
    assert.equal(resolveStaticRequest(root, "/linked"), null);
  } finally {
    await rm(fixture, { recursive: true, force: true });
  }
});
