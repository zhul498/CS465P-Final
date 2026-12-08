import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { validateSet } from "../src/validate.js";

const validSet = { exercise_id: 1, reps: 10, weight: 135 };

describe("validateSet", () => {
  test("accepts a valid set", () => {
    assert.equal(validateSet(validSet), null);
  });

  test("accepts numbers sent as strings (form inputs)", () => {
    assert.equal(validateSet({ exercise_id: "1", reps: "10", weight: "135" }), null);
  });

  test("accepts 0 weight for bodyweight sets", () => {
    assert.equal(validateSet({ ...validSet, weight: 0 }), null);
    assert.equal(validateSet({ ...validSet, weight: "0" }), null);
  });

  test("accepts fractional weight", () => {
    assert.equal(validateSet({ ...validSet, weight: 137.5 }), null);
  });

  describe("weight", () => {
    const weightError = "weight must be a number of 0 or more";

    test("rejects blank weight", () => {
      assert.equal(validateSet({ ...validSet, weight: "" }), weightError);
      assert.equal(validateSet({ ...validSet, weight: "   " }), weightError);
    });

    test("rejects null or missing weight", () => {
      assert.equal(validateSet({ ...validSet, weight: null }), weightError);
      assert.equal(validateSet({ exercise_id: 1, reps: 10 }), weightError);
    });

    test("rejects negative or non-numeric weight", () => {
      assert.equal(validateSet({ ...validSet, weight: -5 }), weightError);
      assert.equal(validateSet({ ...validSet, weight: "abc" }), weightError);
    });
  });

  describe("reps", () => {
    const repsError = "reps must be a whole number of 1 or more";

    test("rejects fractional reps", () => {
      assert.equal(validateSet({ ...validSet, reps: 2.5 }), repsError);
      assert.equal(validateSet({ ...validSet, reps: "2.5" }), repsError);
    });

    test("rejects 0, negative, blank or null reps", () => {
      assert.equal(validateSet({ ...validSet, reps: 0 }), repsError);
      assert.equal(validateSet({ ...validSet, reps: -1 }), repsError);
      assert.equal(validateSet({ ...validSet, reps: "" }), repsError);
      assert.equal(validateSet({ ...validSet, reps: null }), repsError);
    });
  });

  describe("exercise_id", () => {
    const idError = "exercise_id must be a positive whole number";

    test("rejects missing, 0 or fractional exercise_id", () => {
      assert.equal(validateSet({ reps: 10, weight: 135 }), idError);
      assert.equal(validateSet({ ...validSet, exercise_id: 0 }), idError);
      assert.equal(validateSet({ ...validSet, exercise_id: 1.5 }), idError);
    });

    test("rejects a missing body", () => {
      assert.equal(validateSet(undefined), idError);
    });
  });
});
