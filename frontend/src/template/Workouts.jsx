import { useState } from 'react';
import WorkoutForm from './WorkoutForm';
import WorkoutDetails from './WorkoutDetails';

const Workouts = function Workouts({
  workouts,
  onAddWorkout,
  onUpdateWorkout,
  onDeleteWorkout,
}) {
  // Filters are local UI state; App owns the workout data.
  const [selectedWorkoutId, setSelectedWorkoutId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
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
      // ID breaks ties so same-date ordering is deterministic.
      const dateOrder = first.date.localeCompare(second.date);
      const order = dateOrder || first.id - second.id;

      return sortOrder === 'oldest' ? order : -order;
    });

  const openNewWorkout = function openNewWorkout() {
    // Clear filters so the new workout appears immediately.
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
      // Close only after saving succeeds; errors stay visible in the form.
      await onAddWorkout(values);
      setShowForm(false);
    } finally {
      setIsSaving(false);
    }
  };

  // The key resets form state when switching between workout details.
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
