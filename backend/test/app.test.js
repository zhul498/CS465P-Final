import { after, before, describe, test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

describe("serving the built frontend", () => {
  let server;
  let baseUrl;
  let frontendDir;

  before(async () => {
    process.env.DB_PATH = ":memory:";
    const { createApp } = await import("../src/app.js");

    // A stand-in for frontend/dist
    frontendDir = fs.mkdtempSync(path.join(os.tmpdir(), "liftlog-dist-"));
    fs.writeFileSync(path.join(frontendDir, "index.html"), "<div id=\"root\"></div>");
    fs.mkdirSync(path.join(frontendDir, "assets"));
    fs.writeFileSync(path.join(frontendDir, "assets", "app.js"), "console.log('hi');");

    server = createApp({ frontendDir }).listen(0);
    baseUrl = `http://localhost:${server.address().port}`;
  });

  after(() => {
    server.close();
    fs.rmSync(frontendDir, { recursive: true, force: true });
  });

  test("serves index.html at the root", async () => {
    const res = await fetch(baseUrl);
    assert.equal(res.status, 200);
    assert.match(res.headers.get("content-type"), /html/);
    assert.equal(await res.text(), "<div id=\"root\"></div>");
  });

  test("serves built asset files", async () => {
    const res = await fetch(`${baseUrl}/assets/app.js`);
    assert.equal(res.status, 200);
    assert.equal(await res.text(), "console.log('hi');");
  });

  test("falls back to index.html for client routes", async () => {
    const res = await fetch(`${baseUrl}/progress`);
    assert.equal(res.status, 200);
    assert.equal(await res.text(), "<div id=\"root\"></div>");
  });

  test("still answers API routes with JSON", async () => {
    const health = await fetch(`${baseUrl}/api/health`);
    assert.deepEqual(await health.json(), { ok: true });

    const exercises = await (await fetch(`${baseUrl}/api/exercises`)).json();
    assert.ok(exercises.some((exercise) => exercise.name === "Bench Press"));
  });

  test("keeps unknown API routes as JSON 404s", async () => {
    const res = await fetch(`${baseUrl}/api/nope`);
    assert.equal(res.status, 404);
    assert.deepEqual(await res.json(), { error: "not found" });
  });
});
