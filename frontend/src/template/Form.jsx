import { useEffect, useState } from 'react';
import { getExercises } from '../api';

const Form = function Form({
  initialSet = null,
  onSave,
  onCancel,
  isSaving = false,
}) {
  const [exerciseId, setExerciseId] = useState(
    String(initialSet?.exercise_id ?? ''),
  );
  const [reps, setReps] = useState(String(initialSet?.reps ?? ''));
  const [weight, setWeight] = useState(String(initialSet?.weight ?? ''));
  const [error, setError] = useState('');

  const [exercises, setExercises] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [retryCount, setRetryCount] = useState(0);

  const fieldsDisabled =
    isSaving || isLoading || Boolean(loadError) || exercises.length === 0;

  const submitLabel = initialSet ? 'Save Changes' : 'Add Set';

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
          setLoadError(requestError.message);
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

  const retryExercises = function retryExercises() {
    setLoadError('');
    setIsLoading(true);
    setRetryCount((previousCount) => previousCount + 1);
  };

  const handleSubmit = async function handleSubmit(event) {
    event.preventDefault();

    if (fieldsDisabled) {
      return;
    }

    setError('');

    const selectedId = Number(exerciseId);
    const repCount = Number(reps);
    const pounds = Number(weight);

    if (
      !Number.isSafeInteger(selectedId) ||
      selectedId < 1 ||
      !exercises.some((exercise) => exercise.id === selectedId)
    ) {
      setError('Please select an exercise.');
      return;
    }

    if (!Number.isSafeInteger(repCount) || repCount < 1) {
      setError('Reps must be a whole number of 1 or more.');
      return;
    }

    if (!weight.trim() || !Number.isFinite(pounds) || pounds < 0) {
      setError('Enter a weight of 0 or more. Use 0 for bodyweight sets.');
      return;
    }

    try {
      await onSave({
        exerciseId: selectedId,
        reps: repCount,
        weight: pounds,
      });
    } catch (saveError) {
      setError(saveError.message);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      aria-labelledby="set-form-title"
      aria-busy={isSaving || isLoading}
    >
      <h3 id="set-form-title">{initialSet ? 'Edit Set' : 'Add Set'}</h3>

      {isLoading && <p role="status">Loading exercises...</p>}

      {loadError && (
        <div>
          <p role="alert">{loadError}</p>

          <button type="button" onClick={retryExercises} disabled={isSaving}>
            Try Again
          </button>
        </div>
      )}

      {!isLoading && !loadError && exercises.length === 0 && (
        <p>No exercises available yet.</p>
      )}

      <div>
        <label htmlFor="set-exercise">Exercise</label>

        <select
          id="set-exercise"
          value={exerciseId}
          onChange={(event) => setExerciseId(event.target.value)}
          disabled={fieldsDisabled}
          required
        >
          <option value="">Choose an exercise</option>

          {exercises.map((exercise) => (
            <option key={exercise.id} value={exercise.id}>
              {exercise.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="set-weight">Weight (lb)</label>

        <input
          id="set-weight"
          type="number"
          min="0"
          step="any"
          value={weight}
          onChange={(event) => setWeight(event.target.value)}
          aria-describedby="set-weight-help"
          disabled={fieldsDisabled}
          required
        />

        <p id="set-weight-help">Use 0 for bodyweight sets.</p>
      </div>

      <div>
        <label htmlFor="set-reps">Reps</label>

        <input
          id="set-reps"
          type="number"
          min="1"
          step="1"
          value={reps}
          onChange={(event) => setReps(event.target.value)}
          disabled={fieldsDisabled}
          required
        />
      </div>

      {error && <p role="alert">{error}</p>}

      <button type="submit" disabled={fieldsDisabled}>
        {isSaving ? 'Saving...' : submitLabel}
      </button>

      <button type="button" onClick={onCancel} disabled={isSaving}>
        Cancel
      </button>
    </form>
  );
};

export default Form;
