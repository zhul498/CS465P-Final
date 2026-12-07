import { useEffect, useState } from 'react';
import { createSet, getWorkout, updateSet } from '../api';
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
    setDeleteError('');
  };

  const openSetForm = function openSetForm(set = null) {
    setEditingSet(set);
    setAction('set');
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

    setIsSaving(true);

    try {
      const savedSet = editingSet
        ? await updateSet(editingSet.id, values)
        : await createSet(workoutId, values);

      setWorkout((previousWorkout) => ({
        ...previousWorkout,
        sets: editingSet
          ? (previousWorkout.sets ?? []).map((set) =>
              set.id === editingSet.id ? savedSet : set,
            )
          : [...(previousWorkout.sets ?? []), savedSet],
      }));

      closeAction();
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async function handleDelete() {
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

  return (
    <main>
      <button type="button" onClick={onBack} disabled={isBusy}>
        Back to Workouts
      </button>

      {isLoading && <p role="status">Loading workout...</p>}

      {loadError && <p role="alert">{loadError}</p>}

      {!isLoading && !loadError && workout && (
        <>
          <h2>{workout.name}</h2>

          <time dateTime={workout.date}>{workout.date}</time>

          <p>{workout.notes}</p>

          {action === null && (
            <div>
              <button
                type="button"
                onClick={() => setAction('editWorkout')}
                disabled={isBusy}
              >
                Edit Workout
              </button>

              <button
                type="button"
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
            <div aria-busy={isDeleting}>
              <p>Delete this workout and all its sets?</p>

              {deleteError && <p role="alert">{deleteError}</p>}

              <button type="button" onClick={handleDelete} disabled={isBusy}>
                {isDeleting ? 'Deleting...' : 'Yes, delete'}
              </button>

              <button type="button" onClick={closeAction} disabled={isBusy}>
                Cancel
              </button>
            </div>
          )}

          <h3>Exercises and Sets</h3>

          {action === null && (
            <button
              type="button"
              onClick={() => openSetForm()}
              disabled={isBusy}
            >
              Add Set
            </button>
          )}

          {action === 'set' && (
            <Form
              key={editingSet?.id ?? 'new'}
              initialSet={editingSet}
              onSave={handleSaveSet}
              onCancel={closeAction}
              isSaving={isSaving}
            />
          )}

          {sets.length === 0 ? (
            <p>No sets added yet.</p>
          ) : (
            <table>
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
                    <td>{set.exercise}</td>
                    <td>{set.weight}</td>
                    <td>{set.reps}</td>
                    <td>
                      <button
                        type="button"
                        onClick={() => openSetForm(set)}
                        disabled={isBusy || action !== null}
                      >
                        Edit
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </>
      )}
    </main>
  );
};

export default WorkoutDetails;
