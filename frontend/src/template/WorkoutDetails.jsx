import { useEffect, useState } from 'react';
import { createSet, deleteSet, getWorkout, updateSet } from '../api';
import Form from './Form';
import WorkoutForm from './WorkoutForm';

const WorkoutDetails = function WorkoutDetails({
  workoutId,
  onBack,
  onUpdateWorkout,
  onDeleteWorkout,
}) {
  const [workout, setWorkout] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [action, setAction] = useState(null);
  const [editingSet, setEditingSet] = useState(null);
  const [setToDelete, setSetToDelete] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const isBusy = isSaving || isDeleting;
  const sets = workout?.sets ?? [];

  useEffect(() => {
    const controller = new AbortController();

    const loadWorkout = async function loadWorkout() {
      try {
        const savedWorkout = await getWorkout(workoutId, controller.signal);

        if (!controller.signal.aborted) {
          setWorkout(savedWorkout);
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setLoadError(error.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    loadWorkout();

    return () => controller.abort();
  }, [workoutId]);

  const closeAction = function closeAction() {
    setAction(null);
    setEditingSet(null);
    setSetToDelete(null);
    setDeleteError('');
  };

  const openSetForm = function openSetForm(set = null) {
    setEditingSet(set);
    setAction('set');
  };

  const startDeleteSet = function startDeleteSet(set) {
    setSetToDelete(set);
    setDeleteError('');
    setAction('deleteSet');
  };

  const handleSaveWorkout = async function handleSaveWorkout(changes) {
    if (isBusy) {
      return;
    }

    setIsSaving(true);

    try {
      const updatedWorkout = await onUpdateWorkout(workoutId, changes);

      setWorkout(updatedWorkout);
      closeAction();
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveSet = async function handleSaveSet(values) {
    if (isBusy) {
      return;
    }

    const submittedSets = Array.isArray(values) ? values : [values];
    const savedSets = [];

    setIsSaving(true);

    try {
      if (editingSet) {
        const savedSet = await updateSet(editingSet.id, submittedSets[0]);

        setWorkout((previousWorkout) => ({
          ...previousWorkout,
          sets: (previousWorkout.sets ?? []).map((set) =>
            set.id === editingSet.id ? savedSet : set,
          ),
        }));
      } else {
        await submittedSets.reduce(
          (previousSave, setValues) =>
            previousSave.then(async () => {
              const savedSet = await createSet(workoutId, setValues);

              savedSets.push(savedSet);

              setWorkout((previousWorkout) => ({
                ...previousWorkout,
                sets: [...(previousWorkout.sets ?? []), savedSet],
              }));
            }),
          Promise.resolve(),
        );
      }

      closeAction();
    } catch (saveError) {
      const error = new Error(saveError.message || 'Unable to save your sets');

      error.savedCount = savedSets.length;
      throw error;
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteWorkout = async function handleDeleteWorkout() {
    if (isBusy) {
      return;
    }

    setDeleteError('');
    setIsDeleting(true);

    try {
      await onDeleteWorkout(workoutId);
      onBack();
    } catch (error) {
      setDeleteError(error.message);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleDeleteSet = async function handleDeleteSet() {
    if (isBusy || setToDelete === null) {
      return;
    }

    const setId = setToDelete.id;

    setDeleteError('');
    setIsDeleting(true);

    try {
      await deleteSet(setId);

      setWorkout((previousWorkout) => ({
        ...previousWorkout,
        sets: (previousWorkout.sets ?? []).filter((set) => set.id !== setId),
      }));

      closeAction();
    } catch (error) {
      setDeleteError(error.message);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <main>
      <button
        className="back-button"
        type="button"
        onClick={onBack}
        disabled={isBusy}
      >
        Back to Workouts
      </button>

      {isLoading && <p role="status">Loading workout...</p>}

      {loadError && <p role="alert">{loadError}</p>}

      {!isLoading && !loadError && workout && (
        <>
          <h2>{workout.name}</h2>

          <time dateTime={workout.date}>{workout.date}</time>

          <p className="workout-notes">{workout.notes}</p>

          {action === null && (
            <div className="workout-actions">
              <button
                type="button"
                onClick={() => setAction('editWorkout')}
                disabled={isBusy}
              >
                Edit Workout
              </button>

              <button
                type="button"
                className="button-danger"
                onClick={() => setAction('deleteWorkout')}
                disabled={isBusy}
              >
                Delete Workout
              </button>
            </div>
          )}

          {action === 'editWorkout' && (
            <WorkoutForm
              initialWorkout={workout}
              onSave={handleSaveWorkout}
              onCancel={closeAction}
              isSaving={isSaving}
            />
          )}

          {action === 'deleteWorkout' && (
            <div className="confirmation" aria-busy={isDeleting}>
              <p>Delete this workout and all its sets?</p>

              {deleteError && <p role="alert">{deleteError}</p>}

              <button
                type="button"
                className="button-danger-filled"
                onClick={handleDeleteWorkout}
                disabled={isBusy}
              >
                {isDeleting ? 'Deleting...' : 'Yes, delete'}
              </button>

              <button type="button" onClick={closeAction} disabled={isBusy}>
                Cancel
              </button>
            </div>
          )}

          <div className="section-heading">
            <h3>Exercises and Sets</h3>

            {action === null && (
              <button
                type="button"
                className="button-primary"
                onClick={() => openSetForm()}
                disabled={isBusy}
              >
                Add Sets
              </button>
            )}
          </div>

          {action === 'set' && (
            <Form
              key={editingSet?.id ?? 'new'}
              initialSet={editingSet}
              onSave={handleSaveSet}
              onCancel={closeAction}
              isSaving={isSaving}
            />
          )}

          {action === 'deleteSet' && setToDelete && (
            <div className="confirmation" aria-busy={isDeleting}>
              <p>
                Delete this {setToDelete.exercise} set? {setToDelete.weight} lb
                × {setToDelete.reps} reps.
              </p>

              {deleteError && <p role="alert">{deleteError}</p>}

              <button
                type="button"
                className="button-danger-filled"
                onClick={handleDeleteSet}
                disabled={isBusy}
              >
                {isDeleting ? 'Deleting...' : 'Yes, delete set'}
              </button>

              <button type="button" onClick={closeAction} disabled={isBusy}>
                Cancel
              </button>
            </div>
          )}

          {sets.length === 0 ? (
            <p>No sets added yet.</p>
          ) : (
            <div
              className="table-scroll"
              role="region"
              aria-label="Workout sets"
              tabIndex={0}
            >
              <table className="sets-table">
                <thead>
                  <tr>
                    <th scope="col">Exercise</th>
                    <th scope="col">Weight (lb)</th>
                    <th scope="col">Reps</th>
                    <th scope="col">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {sets.map((set) => (
                    <tr key={set.id}>
                      <th scope="row">{set.exercise}</th>
                      <td>{set.weight}</td>
                      <td>{set.reps}</td>
                      <td>
                        <div className="row-actions">
                          <button
                            type="button"
                            className="button-small"
                            onClick={() => openSetForm(set)}
                            disabled={isBusy || action !== null}
                          >
                            Edit
                          </button>

                          <button
                            type="button"
                            className="button-small button-danger"
                            onClick={() => startDeleteSet(set)}
                            disabled={isBusy || action !== null}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </main>
  );
};

export default WorkoutDetails;
