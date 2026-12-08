import { Router } from "express";
import db from "../db.js";
import { buildHistory, findRecord } from "../progress.js";
import { validateExercise } from "../validate.js";

const router = Router();

// Every set of one exercise with its workout's date, oldest first
const getExerciseSets = db.prepare(`
  SELECT s.id, s.workout_id, w.date, s.weight, s.reps
  FROM sets s JOIN workouts w ON w.id = s.workout_id
  WHERE s.exercise_id = ?
  ORDER BY w.date, w.id, s.id
`);

// GET /api/exercises — list exercises
router.get("/", (req, res) => {
  res.json(db.prepare("SELECT * FROM exercises ORDER BY name").all());
});

// POST /api/exercises — add a custom exercise
router.post("/", (req, res) => {
  const error = validateExercise(req.body);
  if (error) return res.status(400).json({ error });

  const name = req.body.name.trim();
  const muscleGroup = req.body.muscle_group?.trim() || null;

  // Names are unique, and "bench press" shouldn't sit next to "Bench Press".
  const existing = db
    .prepare("SELECT id FROM exercises WHERE name = ? COLLATE NOCASE")
    .get(name);
  if (existing) return res.status(409).json({ error: "exercise already exists" });

  const { lastInsertRowid } = db
    .prepare("INSERT INTO exercises (name, muscle_group) VALUES (?, ?)")
    .run(name, muscleGroup);
  res
    .status(201)
    .json(db.prepare("SELECT * FROM exercises WHERE id = ?").get(lastInsertRowid));
});

// GET /api/exercises/:id/progress — chart data (one point per workout) + personal record
router.get("/:id/progress", (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    return res.status(400).json({ error: "exercise id must be a positive whole number" });
  }

  const exercise = db.prepare("SELECT * FROM exercises WHERE id = ?").get(id);
  if (!exercise) return res.status(404).json({ error: "exercise not found" });

  const sets = getExerciseSets.all(id);
  res.json({ exercise, history: buildHistory(sets), record: findRecord(sets) });
});

export default router;
