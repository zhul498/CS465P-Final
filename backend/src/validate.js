// True if `date` is a real calendar date in YYYY-MM-DD form (rejects 2026-02-30).
const isValidDate = function isValidDate(date) {
  if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const parsed = new Date(`${date}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === date;
};

// Returns an error message string, or null if the workout body is valid.
export const validateWorkout = function validateWorkout(body) {
  const { name, date } = body ?? {};
  if (typeof name !== "string" || !name.trim()) return "name is required";
  if (!isValidDate(date)) return "date must be a valid date (YYYY-MM-DD)";
  return null;
};

// Accepts a number or a numeric string (form inputs send strings). Anything else is NaN.
const toNumber = function toNumber(value) {
  if (typeof value === "number") return value;
  if (typeof value === "string" && value.trim()) return Number(value);
  return NaN;
};

// Returns an error message string, or null if the set body is valid.
export const validateSet = function validateSet(body) {
  const { exercise_id: exerciseId, reps, weight } = body ?? {};
  const id = toNumber(exerciseId);
  if (!Number.isInteger(id) || id < 1) return "exercise_id must be a positive whole number";
  const count = toNumber(reps);
  if (!Number.isInteger(count) || count < 1) return "reps must be a whole number of 1 or more";
  const pounds = toNumber(weight);
  if (!Number.isFinite(pounds) || pounds < 0) return "weight must be a number of 0 or more";
  return null;
};

// Returns an error message string, or null if the exercise body is valid.
export const validateExercise = function validateExercise(body) {
  const { name, muscle_group: muscleGroup } = body ?? {};
  if (typeof name !== "string" || !name.trim()) return "name is required";
  if (name.trim().length > 50) return "name must be 50 characters or fewer";
  if (muscleGroup != null && typeof muscleGroup !== "string") {
    return "muscle_group must be text";
  }
  if (muscleGroup && muscleGroup.trim().length > 30) {
    return "muscle_group must be 30 characters or fewer";
  }
  return null;
};
