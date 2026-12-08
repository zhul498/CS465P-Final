import { useEffect, useState } from 'react';
import { getExercises } from '../api';

const Progress = function Progress() {
  const [exercises, setExercises] = useState([]);
  const [selectedExerciseId, setSelectedExerciseId] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    const loadExercises = async function loadExercises() {
      try {
        const savedExercises = await getExercises(controller.signal);

        if (!controller.signal.aborted) {
          setExercises(savedExercises);
        }
      } catch (requestError) {
        if (!controller.signal.aborted) {
          setError(requestError.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    loadExercises();

    return () => controller.abort();
  }, [retryCount]);

  const retryLoading = function retryLoading() {
    setError('');
    setIsLoading(true);
    setRetryCount((previousCount) => previousCount + 1);
  };

  const selectedExercise = exercises.find(
    (exercise) => String(exercise.id) === selectedExerciseId,
  );

  return (
    <main>
      <h2>Progress & Personal Records</h2>
      <p>Select an exercise to view its information.</p>

      {isLoading && <p role="status">Loading exercises...</p>}

      {!isLoading && error && (
        <div>
          <p role="alert">{error}</p>

          <button type="button" onClick={retryLoading}>
            Try Again
          </button>
        </div>
      )}

      {!isLoading && !error && (
        <>
          {exercises.length === 0 ? (
            <p>No exercises available yet.</p>
          ) : (
            <>
              <label htmlFor="progress-exercise">Exercise</label>

              <select
                id="progress-exercise"
                value={selectedExerciseId}
                onChange={(event) => setSelectedExerciseId(event.target.value)}
              >
                <option value="">Choose an exercise</option>

                {exercises.map((exercise) => (
                  <option key={exercise.id} value={exercise.id}>
                    {exercise.name}
                  </option>
                ))}
              </select>

              {selectedExercise && (
                <article>
                  <h3>{selectedExercise.name}</h3>

                  <p>
                    <strong>Muscle group:</strong>{' '}
                    {selectedExercise.muscle_group || 'Not specified'}
                  </p>

                  <p>Progress charts and personal records are coming soon.</p>
                </article>
              )}
            </>
          )}
        </>
      )}
    </main>
  );
};

export default Progress;
