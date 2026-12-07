import { useState } from 'react';
import WorkoutForm from './WorkoutForm';
import WorkoutDetails from './WorkoutDetails';

const Workouts = function Workouts({
  workouts,
  onAddWorkout,
  onUpdateWorkout,
  onDeleteWorkout,
}) {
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
      const dateOrder = first.date.localeCompare(second.date);
      const order = dateOrder || first.id - second.id;

      return sortOrder === 'oldest' ? order : -order;
    });

  const openNewWorkout = function openNewWorkout() {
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
      await onAddWorkout(values);
      setShowForm(false);
    } finally {
      setIsSaving(false);
    }
  };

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
      <h2>My Workouts</h2>

      <button
        type="button"
        onClick={openNewWorkout}
        disabled={isSaving || showForm}
      >
        New Workout
      </button>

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
          <section aria-label="Workout filters">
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

          <div>
            {visibleWorkouts.map((workout) => (
              <article key={workout.id}>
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
