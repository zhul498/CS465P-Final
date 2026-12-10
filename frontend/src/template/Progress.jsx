import { useEffect, useState } from 'react';
import { getExercises, getProgress } from '../api';
import ProgressChart from './ProgressChart';

const Progress = function Progress() {
  const [exerciseState, setExerciseState] = useState({
    items: [],
    loading: true,
    error: '',
  });
  const [selectedExerciseId, setSelectedExerciseId] = useState('');
  const [progressState, setProgressState] = useState({
    data: null,
    loading: false,
    error: '',
  });
  const [exerciseRetry, setExerciseRetry] = useState(0);
  const [progressRetry, setProgressRetry] = useState(0);

  // One response supplies the selected exercise, its personal record, and per-workout history.
  const progress = progressState.data;

  useEffect(() => {
    // Load the exercise catalog separately from history so each request can fail and retry independently.
    const controller = new AbortController();

    getExercises(controller.signal)
      .then((items) => {
        if (!controller.signal.aborted) {
          setExerciseState({ items, loading: false, error: '' });
        }
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          setExerciseState({
            items: [],
            loading: false,
            error: error.message,
          });
        }
      });

    return () => controller.abort();
  }, [exerciseRetry]);

  useEffect(() => {
    // Changing exercises aborts the old request so a late response cannot replace current data.
    if (!selectedExerciseId) {
      return undefined;
    }

    const controller = new AbortController();

    getProgress(selectedExerciseId, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) {
          setProgressState({ data, loading: false, error: '' });
        }
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          setProgressState({
            data: null,
            loading: false,
            error: error.message,
          });
        }
      });

    return () => controller.abort();
  }, [selectedExerciseId, progressRetry]);

  const changeExercise = function changeExercise(event) {
    const id = event.target.value;

    setSelectedExerciseId(id);
    // Clear the previous exercise's record and chart while the new selection loads.
    setProgressState({
      data: null,
      loading: Boolean(id),
      error: '',
    });
  };

  const retryExercises = function retryExercises() {
    setExerciseState({ items: [], loading: true, error: '' });
    setExerciseRetry((previousCount) => previousCount + 1);
  };

  const retryProgress = function retryProgress() {
    setProgressState({ data: null, loading: true, error: '' });
    setProgressRetry((previousCount) => previousCount + 1);
  };

  // The graph and expandable table share one history result: a visual trend plus exact values.
  return (
    <main>
      <h2>Progress & Personal Records</h2>
      <p>Choose an exercise to see your workout history and personal record</p>

      {exerciseState.loading && <p role="status">Loading exercises</p>}

      {exerciseState.error && (
        <div>
          <p role="alert">{exerciseState.error}</p>
          <button type="button" onClick={retryExercises}>
            Try Again
          </button>
        </div>
      )}

      {!exerciseState.loading && !exerciseState.error && (
        <>
          {exerciseState.items.length === 0 ? (
            <p>No exercises available yet</p>
          ) : (
            <>
              <label htmlFor="progress-exercise">Exercise</label>
              <select
                id="progress-exercise"
                value={selectedExerciseId}
                onChange={changeExercise}
              >
                <option value="">Choose an exercise</option>

                {exerciseState.items.map((exercise) => (
                  <option key={exercise.id} value={exercise.id}>
                    {exercise.name}
                  </option>
                ))}
              </select>
            </>
          )}
        </>
      )}

      {progressState.loading && <p role="status">Loading progress</p>}

      {progressState.error && (
        <div>
          <p role="alert">{progressState.error}</p>
          <button type="button" onClick={retryProgress}>
            Try Again
          </button>
        </div>
      )}

      {progress && (
        <>
          <article>
            <h3>{progress.exercise.name}</h3>
            <p>
              <strong>Muscle group:</strong>{' '}
              {progress.exercise.muscle_group || 'Not specified'}
            </p>

            {progress.record ? (
              <>
                <h4>Personal record</h4>
                <p>
                  <strong>{progress.record.weight} lb</strong>
                  {' × '}
                  {progress.record.reps} reps
                </p>
                <p>
                  Recorded on{' '}
                  <time dateTime={progress.record.date}>
                    {progress.record.date}
                  </time>
                </p>
                <p>Based on your heaviest set, with reps breaking a tie</p>
              </>
            ) : (
              <p>No sets logged for this exercise yet</p>
            )}
          </article>

          {progress.history.length > 0 && (
            <>
              <div className="section-heading">
                <h3>Weight by Workout</h3>
              </div>

              <ProgressChart
                history={progress.history}
                exerciseName={progress.exercise.name}
              />

              <details>
                <summary>View workout data</summary>

                <div
                  className="table-scroll"
                  role="region"
                  aria-label={`${progress.exercise.name} workout history`}
                  tabIndex={0}
                >
                  <table className="sets-table">
                    <thead>
                      <tr>
                        <th scope="col">Date</th>
                        <th scope="col">Top weight (lb)</th>
                        <th scope="col">Reps at top weight</th>
                        <th scope="col">Total sets</th>
                        <th scope="col">Volume (lb × reps)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {progress.history.map((workout) => (
                        <tr key={workout.workout_id}>
                          <th scope="row">
                            <time dateTime={workout.date}>{workout.date}</time>
                          </th>
                          <td>{workout.weight}</td>
                          <td>{workout.reps}</td>
                          <td>{workout.sets}</td>
                          <td>{workout.volume.toLocaleString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </details>
            </>
          )}
        </>
      )}
    </main>
  );
};

export default Progress;
