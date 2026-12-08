import { after, before, describe, test } from "node:test";
import assert from "node:assert/strict";
import express from "express";
import { buildHistory, findRecord } from "../src/progress.js";

const set = (id, workoutId, date, weight, reps) => ({
  id, workout_id: workoutId, date, weight, reps,
});

describe("buildHistory", () => {
  test("returns no points for no sets", () => {
    assert.deepEqual(buildHistory([]), []);
  });

  test("makes one point per workout with its heaviest set and volume", () => {
    const sets = [
      set(1, 1, "2026-11-16", 135, 10),
      set(2, 1, "2026-11-16", 155, 5),
      set(3, 2, "2026-11-20", 160, 3),
    ];
    assert.deepEqual(buildHistory(sets), [
      { workout_id: 1, date: "2026-11-16", weight: 155, reps: 5, sets: 2, volume: 2125 },
      { workout_id: 2, date: "2026-11-20", weight: 160, reps: 3, sets: 1, volume: 480 },
    ]);
  });

  test("keeps the most reps when the top weight repeats", () => {
    const sets = [set(1, 1, "2026-11-16", 155, 3), set(2, 1, "2026-11-16", 155, 6)];
    assert.equal(buildHistory(sets)[0].reps, 6);
  });
});

describe("findRecord", () => {
  test("returns null for no sets", () => {
    assert.equal(findRecord([]), null);
  });

  test("picks the heaviest set, then the most reps, then the earliest", () => {
    const sets = [
      set(1, 1, "2026-11-16", 185, 3),
      set(2, 2, "2026-11-20", 185, 5),
      set(3, 3, "2026-11-24", 185, 5),
      set(4, 3, "2026-11-24", 135, 12),
    ];
    assert.deepEqual(findRecord(sets), {
      set_id: 2, workout_id: 2, date: "2026-11-20", weight: 185, reps: 5,
    });
  });

  test("counts 0 weight (bodyweight) sets", () => {
    assert.deepEqual(findRecord([set(1, 1, "2026-11-16", 0, 12)]), {
      set_id: 1, workout_id: 1, date: "2026-11-16", weight: 0, reps: 12,
    });
  });
});

describe("GET /api/exercises/:id/progress", () => {
  let server;
  let baseUrl;
  let db;

  before(async () => {
    process.env.DB_PATH = ":memory:";
    db = (await import("../src/db.js")).default;
    const { default: exercises } = await import("../src/routes/exercises.js");

    const app = express();
    app.use("/api/exercises", exercises);
    server = app.listen(0);
    baseUrl = `http://localhost:${server.address().port}/api/exercises`;

    const addWorkout = db.prepare("INSERT INTO workouts (name, date) VALUES (?, ?)");
    const addSet = db.prepare(
      "INSERT INTO sets (workout_id, exercise_id, reps, weight) VALUES (?, 1, ?, ?)",
    );
    // Logged out of order on purpose: the later workout is created first.
    const later = addWorkout.run("Push Day", "2026-11-20").lastInsertRowid;
    const earlier = addWorkout.run("Push Day", "2026-11-16").lastInsertRowid;
    addSet.run(later, 5, 155);
    addSet.run(earlier, 10, 135);
    addSet.run(earlier, 8, 145);
  });

  after(() => server.close());

  test("returns the exercise, history oldest first and the record", async () => {
    const res = await fetch(`${baseUrl}/1/progress`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.exercise.name, "Bench Press");
    assert.deepEqual(body.history.map((point) => [point.date, point.weight, point.reps]), [
      ["2026-11-16", 145, 8],
      ["2026-11-20", 155, 5],
    ]);
    assert.equal(body.record.weight, 155);
    assert.equal(body.record.date, "2026-11-20");
  });

  test("returns empty history and a null record for an exercise with no sets", async () => {
    const res = await fetch(`${baseUrl}/3/progress`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.exercise.name, "Squat");
    assert.deepEqual(body.history, []);
    assert.equal(body.record, null);
  });

  test("returns 404 for an exercise that doesn't exist", async () => {
    const res = await fetch(`${baseUrl}/999/progress`);
    assert.equal(res.status, 404);
    assert.deepEqual(await res.json(), { error: "exercise not found" });
  });

  test("returns 400 for an id that isn't a positive whole number", async () => {
    const results = await Promise.all(
      ["abc", "0", "1.5", "-2"].map((id) => fetch(`${baseUrl}/${id}/progress`)),
    );
    results.forEach((res) => assert.equal(res.status, 400));
  });
});
