import { useEffect, useRef, useState } from 'react';
import { createExercise } from '../api';

const ExerciseForm = function ExerciseForm({ onCreated, onCancel }) {
  const [name, setName] = useState('');
  const [muscleGroup, setMuscleGroup] = useState('');
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const nameInputRef = useRef(null);

  useEffect(() => {
    // Focus the first field when the inline form opens for keyboard users.
    nameInputRef.current?.focus();
  }, []);

  const handleSubmit = async function handleSubmit(event) {
    event.preventDefault();

    // Ignore duplicate submits while a create request is in flight.
    if (isSaving) {
      return;
    }

    // Trim before validating limits and saving so whitespace-only names are rejected consistently.
    const trimmedName = name.trim();
    const trimmedGroup = muscleGroup.trim();

    setError('');

    if (!trimmedName) {
      setError('Please enter an exercise name');
      return;
    }

    if (trimmedName.length > 50) {
      setError('Exercise name must be 50 characters or fewer');
      return;
    }

    if (trimmedGroup.length > 30) {
      setError('Muscle group must be 30 characters or fewer');
      return;
    }

    // Only close through onCreated after the API returns the saved exercise record.
    setIsSaving(true);

    try {
      const exercise = await createExercise({
        name: trimmedName,
        muscleGroup: trimmedGroup,
      });

      onCreated(exercise);
    } catch (requestError) {
      setError(requestError.message || 'Unable to save the exercise');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      aria-labelledby="exercise-form-title"
      aria-busy={isSaving}
    >
      <h3 id="exercise-form-title">Add Exercise</h3>
      <p>Save an exercise to use in your workouts</p>

      <div>
        <label htmlFor="new-exercise-name">Exercise name</label>

        <input
          ref={nameInputRef}
          id="new-exercise-name"
          name="name"
          type="text"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Incline Dumbbell Press"
          maxLength={50}
          disabled={isSaving}
          required
        />
      </div>

      <div>
        <label htmlFor="new-exercise-muscle-group">
          Muscle group (optional)
        </label>

        <input
          id="new-exercise-muscle-group"
          name="muscleGroup"
          type="text"
          value={muscleGroup}
          onChange={(event) => setMuscleGroup(event.target.value)}
          placeholder="Chest"
          maxLength={30}
          disabled={isSaving}
        />
      </div>

      {error && <p role="alert">{error}</p>}

      <button type="submit" disabled={isSaving}>
        {isSaving ? 'Saving' : 'Save Exercise'}
      </button>

      <button type="button" onClick={onCancel} disabled={isSaving}>
        Cancel
      </button>
    </form>
  );
};

export default ExerciseForm;
