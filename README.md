# LiftLog Frontend

The React and Vite frontend for our workout tracker

## Run locally

From the project root:

cd frontend
npm install
npm run dev

Open the local URL shown in the terminal

## Current features

- Switch between Workouts and Progress
- Create a workout with a name, date, and optional notes
- Reject blank workout names and invalid dates
- Open a workout to view its exercises, weights, and reps
- Cancel the workout form and clear its inputs
- Show an empty message when there are no workouts or sets

## Current limitations

The app uses sample data and React state. Added workouts reset
when the browser refreshes

The backend API is not connected yet. Temporary workout IDs will
be replaced with IDs returned by the backend during integration

Progress is currently a placeholder. Editing and deleting workouts,
managing sets, progress charts, and styling are still planned

## Checks

npm run lint
npm run build

## Run the whole app on one port

From the project root, build the frontend and start the backend. Express serves
the API and the built site together:

```bash
npm run build
npm start
```

Open `http://localhost:3000`. Set `PORT` to use another port and `DB_PATH` to
choose where the SQLite file goes (default `backend/liftlog.db`).

## Deploy (Render)

Create one Render Web Service from this repo:

- Root directory: leave blank (repo root)
- Build command: `npm run build`
- Start command: `npm start`
- Environment: `NODE_VERSION=22`, `DB_PATH=data/liftlog.db`
- Health check path: `/api/health`

Render sets `PORT` itself. On the free plan the disk isn't kept, so the
database resets on every redeploy or restart; the starter exercises are added
back automatically on start.
