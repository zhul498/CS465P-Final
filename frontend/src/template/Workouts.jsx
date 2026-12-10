import { useState } from 'react';
import WorkoutForm from './WorkoutForm';
import WorkoutDetails from './WorkoutDetails';

const Workouts = function Workouts({
  workouts,
  onAddWorkout,
  onUpdateWorkout,
  onDeleteWorkout,
}) {
  // List filters are UI state; workouts themselves remain owned by App and shared with details.
  const [selectedWorkoutId, setSelectedWorkoutId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortOrder, setSortOrder] = useState('newest');

  const searchText = searchTerm.trim().toLowerCase();

  // Keep the API-backed list unchanged; the ID tie-breaker makes same-date ordering stable.
  const visibleWorkouts = workouts
    .filter((workout) =>
      `${workout.name} ${workout.notes ?? ''}`
        .toLowerCase()
        .includes(searchText),
    )
    .sort((first, second) => {
      // ISO date strings compare chronologically; IDs make equal-date results deterministic.
      const dateOrder = first.date.localeCompare(second.date);
      const order = dateOrder || first.id - second.id;

      return sortOrder === 'oldest' ? order : -order;
    });

  const openNewWorkout = function openNewWorkout() {
    // Clear filters so the newly created workout is visible in the list afterward.
    setSearchTerm('');
    setShowForm(true);
  };

  const openWorkout = function openWorkout(id) {
    setShowForm(false);
    setSelectedWorkoutId(id);
  };

  const handleAddWorkout = async function handleAddWorkout(values) {
    if (isSaving) {
      return;
    }

    setIsSaving(true);

    try {
      // Close the editor only after persistence succeeds; errors stay visible in WorkoutForm.
      await onAddWorkout(values);
      setShowForm(false);
    } finally {
      setIsSaving(false);
    }
  };

  // This is an in-component detail view, not a separate route; the key resets per-workout state.
  // Going back clears the ID and restores the filtered/sorted list.
  if (selectedWorkoutId !== null) {
    return (
      <WorkoutDetails
        key={selectedWorkoutId}
        workoutId={selectedWorkoutId}
        onBack={() => setSelectedWorkoutId(null)}
        onUpdateWorkout={onUpdateWorkout}
        onDeleteWorkout={onDeleteWorkout}
      />
    );
  }

  return (
    <main>
      <div className="page-heading">
        <h2>My Workouts</h2>

        <button
          type="button"
          className="button-primary"
          onClick={openNewWorkout}
          disabled={isSaving || showForm}
        >
          New Workout
        </button>
      </div>

      {showForm && (
        <WorkoutForm
          onSave={handleAddWorkout}
          onCancel={() => setShowForm(false)}
          isSaving={isSaving}
        />
      )}

      {workouts.length === 0 && (
        <p>No workouts yet. Start by adding your first workout.</p>
      )}

      {workouts.length > 0 && (
        <>
          <section className="workout-filters" aria-label="Workout filters">
            <div>
              <label htmlFor="workout-search">Search workouts</label>

              <input
                id="workout-search"
                type="search"
                placeholder="Search by name or notes"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                disabled={isSaving}
              />
            </div>

            <div>
              <label htmlFor="workout-sort">Sort by date</label>

              <select
                id="workout-sort"
                value={sortOrder}
                onChange={(event) => setSortOrder(event.target.value)}
                disabled={isSaving}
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

          <div className="workout-list">
            {visibleWorkouts.map((workout) => (
              <article className="workout-card" key={workout.id}>
                <h3>
                  <button
                    type="button"
                    onClick={() => openWorkout(workout.id)}
                    disabled={isSaving}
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
