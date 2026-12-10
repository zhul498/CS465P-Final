// Shared transport gives every caller the same contract: parsed data on success, null for 204,
// and an Error for failed requests or malformed successful responses.
const request = async function request(url, options = {}) {
  const response = await fetch(url, options);

  // DELETE endpoints may return 204 with no body; other successful responses must be JSON.
  if (response.status === 204) {
    return null;
  }

  const data = await response.json().catch((error) => {
    // Do not turn a cancelled fetch into a malformed-response error.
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

// Convert relationship fields to the API's snake_case once here, not separately in each form.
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

// Each wrapper names one endpoint so components do not need to know fetch URLs or HTTP methods.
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
