# LiftLog Frontend

React and Vite frontend for logging workouts, managing sets, and tracking progress

## Current features

- Create, view, edit, and delete workouts
- Search workouts by name or notes and sort by date
- Choose an exercise and enter multiple sets with weight in lb and reps
- Add or remove set rows before saving
- Edit and delete saved sets with delete confirmation
- View a progress chart showing the heaviest set per workout
- Display personal records with weight, reps, and date
- Expand workout history to see set counts and volume
- Show loading, error, and empty states
- Use a responsive black and yellow layout

The frontend connects to the backend API for workouts, exercises, sets, and progress
Workout and set data is stored in SQLite by the backend and stays available after refreshing the browser

## Run locally

Start the backend in a separate terminal using the instructions in [backend/README.md](../backend/README.md)

From the frontend folder:

```bash
npm install
npm run dev
```

Open the local URL printed by Vite

During development, Vite forwards requests under `/api` to the backend on port 3000

## Checks

Run these commands from the frontend folder:

```bash
npm run lint
npm run build
```

The build creates the production frontend in `frontend/dist`

For running the whole app on one port and deployment instructions, see the [root README](../README.md)

## Progress chart

Select an exercise to load its saved workout history

- Each chart point represents the heaviest set for that exercise in one workout
- The personal record uses the highest weight overall, with reps breaking a tie
- The history table shows the top weight, reps, total sets, and volume for each workout
- Chart.js handles drawing the chart

## Outside libraries and tools

| Library or tool                      | Used for                                 |
| ------------------------------------ | ---------------------------------------- |
| [React](https://react.dev/)          | Components, state, and user interactions |
| [Vite](https://vite.dev/)            | Development server and production build  |
| [Chart.js](https://www.chartjs.org/) | Workout progress chart                   |
| [ESLint](https://eslint.org/)        | Frontend code checks                     |

## Planned work

Add a form for creating custom exercises in a separate PR

The backend route and createExercise API helper already exist
The frontend currently lets users select exercises from the saved list

## Frontend documentation

- [Plan](documentation/plan.md)
- [Journal](documentation/journal.md)
