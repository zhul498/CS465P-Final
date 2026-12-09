import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import Database from "better-sqlite3";

// Default to backend/liftlog.db no matter which folder the server is started from.
const defaultPath = fileURLToPath(new URL("../liftlog.db", import.meta.url));
const dbPath = process.env.DB_PATH ?? defaultPath;

// Make sure the folder for the database file exists (e.g. DB_PATH=data/liftlog.db on a fresh host).
if (dbPath !== ":memory:") {
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
}

const db = new Database(dbPath);
db.pragma("foreign_keys = ON");

db.exec(`
  CREATE TABLE IF NOT EXISTS exercises (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    name         TEXT NOT NULL UNIQUE,
    muscle_group TEXT
  );

  CREATE TABLE IF NOT EXISTS workouts (
    id    INTEGER PRIMARY KEY AUTOINCREMENT,
    name  TEXT NOT NULL,
    date  TEXT NOT NULL,
    notes TEXT NOT NULL DEFAULT ''
  );

  CREATE TABLE IF NOT EXISTS sets (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    workout_id  INTEGER NOT NULL REFERENCES workouts(id) ON DELETE CASCADE,
    exercise_id INTEGER NOT NULL REFERENCES exercises(id),
    reps        INTEGER NOT NULL,
    weight      REAL NOT NULL
  );
`);

// Seed a few common lifts so the exercise list isn't empty on first run.
// This runs on every start, so a host that wipes the database gets them back.
const seed = db.prepare(
  "INSERT OR IGNORE INTO exercises (name, muscle_group) VALUES (?, ?)",
);
const starterExercises = [
  ["Bench Press", "Chest"],
  ["Shoulder Press", "Shoulders"],
  ["Squat", "Legs"],
  ["Deadlift", "Back"],
  ["Barbell Row", "Back"],
];
starterExercises.forEach(([name, group]) => {
  seed.run(name, group);
});

export default db;
