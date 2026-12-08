import { after, before, describe, test } from "node:test";
import assert from "node:assert/strict";
import express from "express";
import { validateExercise } from "../src/validate.js";

describe("validateExercise", () => {
  test("accepts a name with or without a muscle group", () => {
    assert.equal(validateExercise({ name: "Front Squat", muscle_group: "Legs" }), null);
    assert.equal(validateExercise({ name: "Front Squat" }), null);
    assert.equal(validateExercise({ name: "Front Squat", muscle_group: null }), null);
  });

  test("rejects a missing, blank or non-text name", () => {
    const nameError = "name is required";
    assert.equal(validateExercise({}), nameError);
    assert.equal(validateExercise({ name: "   " }), nameError);
    assert.equal(validateExercise({ name: 5 }), nameError);
    assert.equal(validateExercise(undefined), nameError);
  });

  test("rejects names or muscle groups that are too long", () => {
    assert.equal(
      validateExercise({ name: "x".repeat(51) }),
      "name must be 50 characters or fewer",
    );
    assert.equal(
      validateExercise({ name: "Curl", muscle_group: "x".repeat(31) }),
      "muscle_group must be 30 characters or fewer",
    );
  });

  test("rejects a muscle group that isn't text", () => {
    assert.equal(
      validateExercise({ name: "Curl", muscle_group: 3 }),
      "muscle_group must be text",
    );
  });
});

describe("POST /api/exercises", () => {
  let server;
  let baseUrl;

  const post = (body) => fetch(baseUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  before(async () => {
    process.env.DB_PATH = ":memory:";
    const { default: exercises } = await import("../src/routes/exercises.js");

    const app = express();
    app.use(express.json());
    app.use("/api/exercises", exercises);
    server = app.listen(0);
    baseUrl = `http://localhost:${server.address().port}/api/exercises`;
  });

  after(() => server.close());

  test("adds an exercise and lists it next to the starter ones", async () => {
    const res = await post({ name: "  Romanian Deadlift ", muscle_group: " Legs " });
    assert.equal(res.status, 201);
    const created = await res.json();
    assert.equal(created.name, "Romanian Deadlift");
    assert.equal(created.muscle_group, "Legs");
    assert.ok(Number.isInteger(created.id));

    const list = await (await fetch(baseUrl)).json();
    assert.ok(list.some((exercise) => exercise.id === created.id));
    assert.ok(list.some((exercise) => exercise.name === "Bench Press"));
  });

  test("stores a blank muscle group as null", async () => {
    const res = await post({ name: "Farmer Carry", muscle_group: "" });
    assert.equal(res.status, 201);
    assert.equal((await res.json()).muscle_group, null);
  });

  test("returns 409 for a name that already exists, ignoring case", async () => {
    const res = await post({ name: "bench press" });
    assert.equal(res.status, 409);
    assert.deepEqual(await res.json(), { error: "exercise already exists" });
  });

  test("returns 400 for a bad body", async () => {
    const res = await post({ muscle_group: "Chest" });
    assert.equal(res.status, 400);
    assert.deepEqual(await res.json(), { error: "name is required" });
  });
});
