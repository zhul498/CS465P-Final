import { useEffect, useRef, useState } from 'react';
import { getExercises } from '../api';
import ExerciseForm from './ExerciseForm';

const createRow = function createRow(set = null) {
  // Stable IDs keep React inputs attached to the right set when rows are removed.
  return {
    id: crypto.randomUUID(),
    weight: String(set?.weight ?? ''),
    reps: String(set?.reps ?? ''),
  };
};

const Form = function Form({
  initialSet = null,
  onSave,
  onCancel,
  isSaving = false,
}) {
  const [exerciseId, setExerciseId] = useState(
    String(initialSet?.exercise_id ?? ''),
  );
  // Editing starts with one existing set; a new batch starts with three blank rows.
  const [rows, setRows] = useState(() =>
    initialSet
      ? [createRow(initialSet)]
      : Array.from({ length: 3 }, () => createRow()),
  );
  const [error, setError] = useState('');
  const [exercises, setExercises] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [retryCount, setRetryCount] = useState(0);
  const [showExerciseForm, setShowExerciseForm] = useState(false);
  const [notice, setNotice] = useState('');
  const addExerciseButtonRef = useRef(null);

  // Loading, saving, and catalog errors control which fields can be used at each point.
  const exerciseActionsDisabled = isSaving || isLoading || Boolean(loadError);
  const fieldsDisabled = exerciseActionsDisabled || exercises.length === 0;

  const submitLabel = initialSet
    ? 'Save Changes'
    : `Save ${rows.length} ${rows.length === 1 ? 'Set' : 'Sets'}`;

  useEffect(() => {
    // Load the exercise catalog for the selector; retryCount reruns this effect after an error.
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

  useEffect(() => {
    if (!showExerciseForm) {
      addExerciseButtonRef.current?.focus();
    }
  }, [showExerciseForm]);

  const openExerciseForm = function openExerciseForm() {
    setNotice('');
    setError('');
    setShowExerciseForm(true);
  };

  const closeExerciseForm = function closeExerciseForm() {
    setShowExerciseForm(false);
  };

  const handleExerciseCreated = function handleExerciseCreated(exercise) {
    // Add the server-created exercise locally and select it so the user can keep logging sets.
    setExercises((previousExercises) =>
      [...previousExercises, exercise].sort((first, second) =>
        first.name.localeCompare(second.name),
      ),
    );
    setExerciseId(String(exercise.id));
    setError('');
    setNotice(`${exercise.name} added and selected`);
    closeExerciseForm();
  };

  const retryExercises = function retryExercises() {
    setLoadError('');
    setIsLoading(true);
    setRetryCount((previousCount) => previousCount + 1);
  };

  const updateRow = function updateRow(id, field, value) {
    setRows((previousRows) =>
      previousRows.map((row) =>
        row.id === id ? { ...row, [field]: value } : row,
      ),
    );
  };

  const addRow = function addRow() {
    // Reuse the previous row's values as a convenience, but give the new row its own ID.
    setRows((previousRows) => [
      ...previousRows,
      createRow(previousRows[previousRows.length - 1]),
    ]);
  };

  const removeRow = function removeRow(id) {
    // Keep at least one row, so the batch form always has a set to submit.
    setRows((previousRows) =>
      previousRows.length > 1
        ? previousRows.filter((row) => row.id !== id)
        : previousRows,
    );
  };

  const handleSubmit = async function handleSubmit(event) {
    event.preventDefault();

    if (fieldsDisabled) {
      return;
    }

    setError('');

    // Inputs arrive as strings; validate IDs and numeric ranges before building the API payload.
    const selectedId = Number(exerciseId);

    if (
      !Number.isSafeInteger(selectedId) ||
      selectedId < 1 ||
      !exercises.some((exercise) => exercise.id === selectedId)
    ) {
      setError('Please select an exercise');
      return;
    }

    const invalidReps = rows.findIndex((row) => {
      const count = Number(row.reps);

      return !Number.isSafeInteger(count) || count < 1;
    });

    if (invalidReps !== -1) {
      setError(
        `Set ${invalidReps + 1}: reps must be a whole number of 1 or more`,
      );
      return;
    }

    const invalidWeight = rows.findIndex((row) => {
      const pounds = Number(row.weight);

      return !row.weight.trim() || !Number.isFinite(pounds) || pounds < 0;
    });

    if (invalidWeight !== -1) {
      setError(`Set ${invalidWeight + 1}: enter a weight of 0 or more`);
      return;
    }

    // Convert controlled input strings to numbers only after every row passes validation.
    const values = rows.map((row) => ({
      exerciseId: selectedId,
      weight: Number(row.weight),
      reps: Number(row.reps),
    }));

    try {
      // Editing sends one object; creating sends the full row array for sequential persistence.
      await onSave(initialSet ? values[0] : values);
    } catch (saveError) {
      const savedCount = saveError.savedCount ?? 0;

      if (!initialSet && savedCount > 0) {
        // Earlier requests may have succeeded; keep only failed and unattempted rows editable.
        setRows((previousRows) => previousRows.slice(savedCount));
        setError(
          `${savedCount} ${savedCount === 1 ? 'set' : 'sets'} saved before the error — ${saveError.message}`,
        );
      } else {
        setError(saveError.message);
      }
    }
  };

  if (showExerciseForm) {
    // Swap in the exercise subform without resetting this form's draft rows.
    return (
      <ExerciseForm
        onCreated={handleExerciseCreated}
        onCancel={closeExerciseForm}
      />
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      aria-labelledby="set-form-title"
      aria-busy={isSaving || isLoading}
    >
      <h3 id="set-form-title">{initialSet ? 'Edit Set' : 'Add Sets'}</h3>

      {isLoading && <p role="status">Loading exercises</p>}

      {loadError && (
        <div>
          <p role="alert">{loadError}</p>

          <button type="button" onClick={retryExercises} disabled={isSaving}>
            Try Again
          </button>
        </div>
      )}

      {!isLoading && !loadError && exercises.length === 0 && (
        <p>No exercises available yet</p>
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

        <div className="row-actions" style={{ marginTop: '12px' }}>
          <button
            ref={addExerciseButtonRef}
            type="button"
            className="button-small"
            onClick={openExerciseForm}
            disabled={exerciseActionsDisabled}
          >
            Add Exercise
          </button>
        </div>
      </div>

      {notice && <p role="status">{notice}</p>}

      <div
        className="table-scroll"
        role="region"
        aria-label="Sets to save"
        tabIndex={0}
      >
        <table className="sets-table">
          <thead>
            <tr>
              <th scope="col">Set</th>
              <th scope="col">Weight (lb)</th>
              <th scope="col">Reps</th>
              {!initialSet && <th scope="col">Actions</th>}
            </tr>
          </thead>

          <tbody>
            {rows.map((row, index) => (
              <tr key={row.id}>
                <th scope="row">Set {index + 1}</th>

                <td>
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={row.weight}
                    aria-label={`Set ${index + 1} weight in pounds`}
                    aria-describedby="set-weight-help"
                    onChange={(event) =>
                      updateRow(row.id, 'weight', event.target.value)
                    }
                    disabled={fieldsDisabled}
                    required
                  />
                </td>

                <td>
                  <input
                    type="number"
                    min="1"
                    step="1"
                    value={row.reps}
                    aria-label={`Set ${index + 1} reps`}
                    onChange={(event) =>
                      updateRow(row.id, 'reps', event.target.value)
                    }
                    disabled={fieldsDisabled}
                    required
                  />
                </td>

                {!initialSet && (
                  <td>
                    <button
                      type="button"
                      className="button-small button-danger"
                      aria-label={`Remove set ${index + 1}`}
                      onClick={() => removeRow(row.id)}
                      disabled={fieldsDisabled || rows.length === 1}
                    >
                      Remove
                    </button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p id="set-weight-help">Use 0 for bodyweight sets</p>

      {error && <p role="alert">{error}</p>}

      <div className="row-actions" style={{ flexWrap: 'wrap' }}>
        {!initialSet && (
          <button type="button" onClick={addRow} disabled={fieldsDisabled}>
            Add Another Set
          </button>
        )}

        <button type="submit" disabled={fieldsDisabled}>
          {isSaving ? 'Saving' : submitLabel}
        </button>

        <button type="button" onClick={onCancel} disabled={isSaving}>
          Cancel
        </button>
      </div>
    </form>
  );
};

export default Form;
