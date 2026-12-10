// Normalize API responses and errors for every caller.
const request = async function request(url, options = {}) {
  const response = await fetch(url, options);

  // DELETE may return 204 without a JSON body.
  if (response.status === 204) {
    return null;
  }

  const data = await response.json().catch((error) => {
    // Preserve cancellation errors instead of treating them as parse failures.
    if (error.name === 'AbortError') {
      throw error;
    }

    return null;
  });

  if (!response.ok) {
    throw new Error(data?.error || 'Unable to complete the request.');
  }

  if (data === null) {
    throw new Error('The server returned an invalid response.');
  }

  return data;
};

const getWorkouts = function getWorkouts(signal) {
  return request('/api/workouts', { signal });
};

const getWorkout = function getWorkout(id, signal) {
  return request(`/api/workouts/${id}`, { signal });
};

const createWorkout = function createWorkout({ name, date, notes }) {
  return request('/api/workouts', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ name, date, notes }),
  });
};

const updateWorkout = function updateWorkout(id, { name, date, notes }) {
  return request(`/api/workouts/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ name, date, notes }),
  });
};

const deleteWorkout = function deleteWorkout(id) {
  return request(`/api/workouts/${id}`, {
    method: 'DELETE',
  });
};

const getExercises = function getExercises(signal) {
  return request('/api/exercises', { signal });
};

// Convert relationship fields to the API's snake_case here.
const createExercise = function createExercise({ name, muscleGroup = '' }) {
  return request('/api/exercises', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      name,
      muscle_group: muscleGroup,
    }),
  });
};

const getProgress = function getProgress(id, signal) {
  return request(`/api/exercises/${id}/progress`, { signal });
};

const createSet = function createSet(workoutId, { exerciseId, reps, weight }) {
  return request(`/api/workouts/${workoutId}/sets`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      exercise_id: exerciseId,
      reps,
      weight,
    }),
  });
};

const updateSet = function updateSet(id, { exerciseId, reps, weight }) {
  return request(`/api/sets/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      exercise_id: exerciseId,
      reps,
      weight,
    }),
  });
};

const deleteSet = function deleteSet(id) {
  return request(`/api/sets/${id}`, {
    method: 'DELETE',
  });
};

export {
  getWorkouts,
  getWorkout,
  getExercises,
  getProgress,
  createExercise,
  createWorkout,
  updateWorkout,
  deleteWorkout,
  createSet,
  updateSet,
  deleteSet,
};
