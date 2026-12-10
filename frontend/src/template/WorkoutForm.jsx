import { useState } from 'react';

const WorkoutForm = function WorkoutForm({
  initialWorkout = null,
  onSave,
  onCancel,
  isSaving = false,
}) {
  // Keep edits local until onSave succeeds; a rejected request leaves the user's entries in place.
  const [name, setName] = useState(initialWorkout?.name ?? '');
  const [date, setDate] = useState(initialWorkout?.date ?? '');
  const [notes, setNotes] = useState(initialWorkout?.notes ?? '');
  const [error, setError] = useState('');

  const submitLabel = initialWorkout ? 'Save Changes' : 'Save Workout';

  const handleSubmit = async function handleSubmit(event) {
    event.preventDefault();

    if (isSaving) {
      return;
    }

    setError('');

    if (!name.trim()) {
      setError('Please enter a workout name.');
      return;
    }

    // Date inputs are strings; validate the real calendar date before sending it unchanged to the API.
    // Parse in UTC and round-trip to avoid local-time shifts and reject normalized invalid dates.
    const workoutDate = new Date(`${date}T00:00:00Z`);

    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
      Number.isNaN(workoutDate.getTime()) ||
      workoutDate.toISOString().slice(0, 10) !== date
    ) {
      setError('Please enter a valid workout date.');
      return;
    }

    try {
      await onSave({
        name: name.trim(),
        date,
        notes: notes.trim(),
      });
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      aria-labelledby="workout-form-title"
      aria-busy={isSaving}
    >
      <h3 id="workout-form-title">
        {initialWorkout ? 'Edit Workout' : 'New Workout'}
      </h3>

      <div>
        <label htmlFor="workout-name">Workout name</label>
        <input
          id="workout-name"
          type="text"
          value={name}
          onChange={(event) => setName(event.target.value)}
          disabled={isSaving}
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
          disabled={isSaving}
          required
        />
      </div>

      <div>
        <label htmlFor="workout-notes">Notes</label>
        <textarea
          id="workout-notes"
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          disabled={isSaving}
        />
      </div>

      {error && <p role="alert">{error}</p>}

      <button type="submit" disabled={isSaving}>
        {isSaving ? 'Saving...' : submitLabel}
      </button>

      <button type="button" onClick={onCancel} disabled={isSaving}>
        Cancel
      </button>
    </form>
  );
};

export default WorkoutForm;
