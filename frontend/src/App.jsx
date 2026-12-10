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
  // App owns navigation and the shared workout list.
  const [page, setPage] = useState('workouts');
  const [workouts, setWorkouts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    // Abort the startup fetch if the app unmounts.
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

  // Update shared state only after the server confirms each mutation.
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

  // Keep the header mounted while page content changes.
  return (
    <>
      <header className="site-header">
        <div className="header-inner">
          <div className="brand">
            <h1>
              Lift<span>Log</span>
            </h1>
            <p>Log your workouts and track your progress</p>
          </div>

          <nav className="site-nav" aria-label="Main navigation">
            <button
              type="button"
              aria-current={page === 'workouts' ? 'page' : undefined}
              onClick={() => setPage('workouts')}
            >
              Workouts
            </button>

            <button
              type="button"
              aria-current={page === 'progress' ? 'page' : undefined}
              onClick={() => setPage('progress')}
            >
              Progress
            </button>
          </nav>
        </div>
      </header>

      <div className="app-content">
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
      </div>
    </>
  );
};

export default App;
