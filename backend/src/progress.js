// Turns one exercise's sets (oldest first, each with workout_id, date, weight, reps)
// into chart points and a personal record for GET /api/exercises/:id/progress.

// A set beats another if it's heavier, or the same weight for more reps.
const isBetter = (set, best) => !best
  || set.weight > best.weight
  || (set.weight === best.weight && set.reps > best.reps);

// One point per workout: its heaviest set (reps at that weight) and total volume (weight x reps).
export const buildHistory = function buildHistory(sets) {
  const points = [];
  const byWorkout = new Map();

  sets.forEach((set) => {
    let point = byWorkout.get(set.workout_id);
    if (!point) {
      point = {
        workout_id: set.workout_id,
        date: set.date,
        weight: set.weight,
        reps: set.reps,
        sets: 0,
        volume: 0,
      };
      byWorkout.set(set.workout_id, point);
      points.push(point);
    } else if (isBetter(set, point)) {
      point.weight = set.weight;
      point.reps = set.reps;
    }
    point.sets += 1;
    point.volume += set.weight * set.reps;
  });

  return points;
};

// The best set ever logged, or null if there are none. Ties go to the earliest one.
export const findRecord = function findRecord(sets) {
  const best = sets.reduce((record, set) => (isBetter(set, record) ? set : record), null);
  if (!best) return null;
  return {
    set_id: best.id,
    workout_id: best.workout_id,
    date: best.date,
    weight: best.weight,
    reps: best.reps,
  };
};
