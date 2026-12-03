import { Router } from "express";
import db from "../db.js";
import { validateSet } from "../validate.js";

const router = Router();

// Same shape as each set in GET /api/workouts/:id
const getSet = db.prepare(`
  SELECT s.id, e.name AS exercise, s.exercise_id, s.weight, s.reps
  FROM sets s JOIN exercises e ON e.id = s.exercise_id
  WHERE s.id = ?
`);

// Returns an error message string, or null if the set body is valid and its exercise exists.
const checkSet = function checkSet(body) {
  const error = validateSet(body);
  if (error) return error;
  const exercise = db
    .prepare("SELECT id FROM exercises WHERE id = ?")
    .get(Number(body.exercise_id));
  return exercise ? null : "exercise not found";
};

// Form inputs send strings, so store the numbers as numbers.
const setValues = (body) => [
  Number(body.exercise_id),
  Number(body.reps),
  Number(body.weight),
];

// POST /api/workouts/:id/sets — add a set to a workout
router.post("/workouts/:id/sets", (req, res) => {
  const error = checkSet(req.body);
  if (error) return res.status(400).json({ error });

  const workout = db
    .prepare("SELECT id FROM workouts WHERE id = ?")
    .get(req.params.id);
  if (!workout) return res.status(404).json({ error: "workout not found" });

  const { lastInsertRowid } = db
    .prepare(
      "INSERT INTO sets (workout_id, exercise_id, reps, weight) VALUES (?, ?, ?, ?)",
    )
    .run(workout.id, ...setValues(req.body));
  res.status(201).json(getSet.get(lastInsertRowid));
});

// PUT /api/sets/:id — update a set
router.put("/sets/:id", (req, res) => {
  const error = checkSet(req.body);
  if (error) return res.status(400).json({ error });

  const { changes } = db
    .prepare("UPDATE sets SET exercise_id = ?, reps = ?, weight = ? WHERE id = ?")
    .run(...setValues(req.body), req.params.id);
  if (!changes) return res.status(404).json({ error: "set not found" });
  res.json(getSet.get(req.params.id));
});

// DELETE /api/sets/:id — delete a set
router.delete("/sets/:id", (req, res) => {
  const { changes } = db
    .prepare("DELETE FROM sets WHERE id = ?")
    .run(req.params.id);
  if (!changes) return res.status(404).json({ error: "set not found" });
  res.status(204).end();
});

export default router;
