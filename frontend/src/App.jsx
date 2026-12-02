import { useEffect, useState } from 'react';
import {
  createWorkout,
  deleteWorkout,
  getWorkouts,
  updateWorkout,
} from './api';
import Workouts from './template/Workouts';
import Progress from './template/Progress';
import './App.css';

const App = function App() {
  const [page, setPage] = useState('workouts');
  const [workouts, setWorkouts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    const loadWorkouts = async function loadWorkouts() {
      try {
        const savedWorkouts = await getWorkouts(controller.signal);

        if (!controller.signal.aborted) {
          setWorkouts(savedWorkouts);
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

    loadWorkouts();

    return () => controller.abort();
  }, []);

  const addWorkout = async function addWorkout(workout) {
    const savedWorkout = await createWorkout(workout);

    setWorkouts((previousWorkouts) => [savedWorkout, ...previousWorkouts]);

    return savedWorkout;
  };

  const editWorkout = async function editWorkout(id, changes) {
    const savedWorkout = await updateWorkout(id, changes);

    setWorkouts((previousWorkouts) =>
      previousWorkouts.map((workout) =>
        workout.id === id ? savedWorkout : workout,
      ),
    );

    return savedWorkout;
  };

  const removeWorkout = async function removeWorkout(id) {
    await deleteWorkout(id);

    setWorkouts((previousWorkouts) =>
      previousWorkouts.filter((workout) => workout.id !== id),
    );
  };

  return (
    <>
      <header>
        <h1>LiftLog</h1>
        <p>Log your workouts and track your progress</p>

        <nav aria-label="Main navigation">
          <button type="button" onClick={() => setPage('workouts')}>
            Workouts
          </button>

          <button type="button" onClick={() => setPage('progress')}>
            Progress
          </button>
        </nav>
      </header>

      {page === 'workouts' ? (
        <>
          {isLoading && (
            <main>
              <p role="status">Loading workouts...</p>
            </main>
          )}

          {!isLoading && loadError && (
            <main>
              <p role="alert">{loadError}</p>
              <p>Refresh the page to try again.</p>
            </main>
          )}

          {!isLoading && !loadError && (
            <Workouts
              workouts={workouts}
              onAddWorkout={addWorkout}
              onUpdateWorkout={editWorkout}
              onDeleteWorkout={removeWorkout}
            />
          )}
        </>
      ) : (
        <Progress />
      )}
    </>
  );
};

export default App;
