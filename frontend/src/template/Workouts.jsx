import { useEffect, useState } from 'react';
import { getWorkout } from '../api';

const Workouts = function Workouts({
  workouts,
  onAddWorkout,
  onUpdateWorkout,
  onDeleteWorkout,
}) {
  const [showForm, setShowForm] = useState(false);
  const [editingWorkoutId, setEditingWorkoutId] = useState(null);
  const [name, setName] = useState('');
  const [date, setDate] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const [selectedWorkoutId, setSelectedWorkoutId] = useState(null);
  const [workoutDetails, setWorkoutDetails] = useState(null);
  const [isLoadingWorkout, setIsLoadingWorkout] = useState(false);
  const [workoutError, setWorkoutError] = useState('');

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortOrder, setSortOrder] = useState('newest');

  const searchText = searchTerm.trim().toLowerCase();

  const visibleWorkouts = workouts
    .filter((workout) =>
      `${workout.name} ${workout.notes ?? ''}`
        .toLowerCase()
        .includes(searchText),
    )
    .sort((first, second) => {
      const dateOrder = first.date.localeCompare(second.date);
      const order = dateOrder || first.id - second.id;

      return sortOrder === 'oldest' ? order : -order;
    });

  const isBusy = isSaving || isDeleting;
  const submitLabel =
    editingWorkoutId === null ? 'Save Workout' : 'Save Changes';

  useEffect(() => {
    if (selectedWorkoutId === null) {
      return undefined;
    }

    const controller = new AbortController();

    const loadWorkout = async function loadWorkout() {
      try {
        const details = await getWorkout(selectedWorkoutId, controller.signal);

        if (!controller.signal.aborted) {
          setWorkoutDetails(details);
        }
      } catch (requestError) {
        if (!controller.signal.aborted) {
          setWorkoutError(requestError.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoadingWorkout(false);
        }
      }
    };

    loadWorkout();

    return () => controller.abort();
  }, [selectedWorkoutId]);

  const closeForm = function closeForm() {
    setShowForm(false);
    setEditingWorkoutId(null);
    setName('');
    setDate('');
    setNotes('');
    setError('');
  };

  const openNewWorkout = function openNewWorkout() {
    closeForm();
    setSearchTerm('');
    setShowForm(true);
  };

  const openWorkout = function openWorkout(id) {
    closeForm();
    setWorkoutDetails(null);
    setWorkoutError('');
    setShowDeleteConfirm(false);
    setDeleteError('');
    setIsLoadingWorkout(true);
    setSelectedWorkoutId(id);
  };

  const backToWorkouts = function backToWorkouts() {
    closeForm();
    setSelectedWorkoutId(null);
    setWorkoutDetails(null);
    setWorkoutError('');
    setIsLoadingWorkout(false);
    setShowDeleteConfirm(false);
    setDeleteError('');
  };

  const startEditing = function startEditing() {
    setEditingWorkoutId(workoutDetails.id);
    setName(workoutDetails.name);
    setDate(workoutDetails.date);
    setNotes(workoutDetails.notes ?? '');
    setError('');
    setShowDeleteConfirm(false);
    setDeleteError('');
    setShowForm(true);
  };

  const startDelete = function startDelete() {
    closeForm();
    setDeleteError('');
    setShowDeleteConfirm(true);
  };

  const handleSubmit = async function handleSubmit(event) {
    event.preventDefault();

    if (isBusy) {
      return;
    }

    setError('');

    if (!name.trim()) {
      setError('Please enter a workout name.');
      return;
    }

    const workoutDate = new Date(`${date}T00:00:00Z`);

    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
      Number.isNaN(workoutDate.getTime()) ||
      workoutDate.toISOString().slice(0, 10) !== date
    ) {
      setError('Please enter a valid workout date.');
      return;
    }

    const workout = {
      name: name.trim(),
      date,
      notes: notes.trim(),
    };

    setIsSaving(true);

    try {
      if (editingWorkoutId === null) {
        await onAddWorkout(workout);
      } else {
        const updatedWorkout = await onUpdateWorkout(editingWorkoutId, workout);

        setWorkoutDetails(updatedWorkout);
      }

      closeForm();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async function handleDelete() {
    if (isBusy || selectedWorkoutId === null) {
      return;
    }

    setDeleteError('');
    setIsDeleting(true);

    try {
      await onDeleteWorkout(selectedWorkoutId);
      backToWorkouts();
    } catch (requestError) {
      setDeleteError(requestError.message);
    } finally {
      setIsDeleting(false);
    }
  };

  const workoutForm = showForm && (
    <form onSubmit={handleSubmit} aria-busy={isSaving}>
      <h3>{editingWorkoutId === null ? 'New Workout' : 'Edit Workout'}</h3>

      <div>
        <label htmlFor="workout-name">Workout name</label>
        <input
          id="workout-name"
          type="text"
          value={name}
          onChange={(event) => setName(event.target.value)}
          disabled={isBusy}
          required
        />
      </div>

      <div>
        <label htmlFor="workout-date">Date</label>
        <input
          id="workout-date"
          type="date"
          value={date}
          onChange={(event) => setDate(event.target.value)}
          disabled={isBusy}
          required
        />
      </div>

      <div>
        <label htmlFor="workout-notes">Notes</label>
        <textarea
          id="workout-notes"
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          disabled={isBusy}
        />
      </div>

      {error && <p role="alert">{error}</p>}

      <button type="submit" disabled={isBusy}>
        {isSaving ? 'Saving...' : submitLabel}
      </button>

      <button type="button" onClick={closeForm} disabled={isBusy}>
        Cancel
      </button>
    </form>
  );

  if (selectedWorkoutId !== null) {
    const sets = workoutDetails?.sets ?? [];

    return (
      <main>
        <button type="button" onClick={backToWorkouts} disabled={isBusy}>
          Back to Workouts
        </button>

        {isLoadingWorkout && <p role="status">Loading workout...</p>}

        {workoutError && <p role="alert">{workoutError}</p>}

        {!isLoadingWorkout && !workoutError && workoutDetails && (
          <>
            <h2>{workoutDetails.name}</h2>

            <time dateTime={workoutDetails.date}>{workoutDetails.date}</time>

            <p>{workoutDetails.notes}</p>

            {!showForm && !showDeleteConfirm && (
              <div>
                <button type="button" onClick={startEditing} disabled={isBusy}>
                  Edit Workout
                </button>

                <button type="button" onClick={startDelete} disabled={isBusy}>
                  Delete Workout
                </button>
              </div>
            )}

            {workoutForm}

            {showDeleteConfirm && (
              <div aria-busy={isDeleting}>
                <p>Delete this workout and all its sets?</p>

                {deleteError && <p role="alert">{deleteError}</p>}

                <button type="button" onClick={handleDelete} disabled={isBusy}>
                  {isDeleting ? 'Deleting...' : 'Yes, delete'}
                </button>

                <button
                  type="button"
                  onClick={() => setShowDeleteConfirm(false)}
                  disabled={isBusy}
                >
                  Cancel
                </button>
              </div>
            )}

            <h3>Exercises and Sets</h3>

            {sets.length === 0 ? (
              <p>No sets added yet.</p>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th scope="col">Exercise</th>
                    <th scope="col">Weight (lb)</th>
                    <th scope="col">Reps</th>
                  </tr>
                </thead>

                <tbody>
                  {sets.map((set) => (
                    <tr key={set.id}>
                      <td>{set.exercise}</td>
                      <td>{set.weight}</td>
                      <td>{set.reps}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </>
        )}
      </main>
    );
  }

  return (
    <main>
      <h2>My Workouts</h2>

      <button
        type="button"
        onClick={openNewWorkout}
        disabled={isBusy || showForm}
      >
        New Workout
      </button>

      {workoutForm}

      {workouts.length === 0 && (
        <p>No workouts yet. Start by adding your first workout.</p>
      )}

      {workouts.length > 0 && (
        <>
          <section aria-label="Workout filters">
            <div>
              <label htmlFor="workout-search">Search workouts</label>

              <input
                id="workout-search"
                type="search"
                placeholder="Search by name or notes"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                disabled={isBusy}
              />
            </div>

            <div>
              <label htmlFor="workout-sort">Sort by date</label>

              <select
                id="workout-sort"
                value={sortOrder}
                onChange={(event) => setSortOrder(event.target.value)}
                disabled={isBusy}
              >
                <option value="newest">Newest first</option>
                <option value="oldest">Oldest first</option>
              </select>
            </div>
          </section>

          <p role="status">
            Showing {visibleWorkouts.length} of {workouts.length} workouts.
          </p>

          {visibleWorkouts.length === 0 && (
            <p>No workouts match your search.</p>
          )}

          <div>
            {visibleWorkouts.map((workout) => (
              <article key={workout.id}>
                <h3>
                  <button
                    type="button"
                    onClick={() => openWorkout(workout.id)}
                    disabled={isBusy}
                  >
                    {workout.name}
                  </button>
                </h3>

                <time dateTime={workout.date}>{workout.date}</time>

                <p>{workout.notes}</p>
              </article>
            ))}
          </div>
        </>
      )}
    </main>
  );
};

export default Workouts;
