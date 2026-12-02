const request = async function request(url, options = {}) {
  const response = await fetch(url, options);

  if (response.status === 204) {
    return null;
  }

  const data = await response.json().catch((error) => {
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

export {
  getWorkouts,
  getWorkout,
  getExercises,
  createWorkout,
  updateWorkout,
  deleteWorkout,
};
