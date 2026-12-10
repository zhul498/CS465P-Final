# LiftLog

LiftLog is a workout tracker. You log a workout, add the sets you did (exercise,
weight and reps), and the Progress page charts each lift over time and shows
your personal record.

Final project for CS465P at Portland State University.

- **Live app:** https://cs465p-final.onrender.com/
- **Repo:** https://github.com/zhul498/CS465P-Final

## Who built what

| Person   | Part                                                         |
| -------- | ------------------------------------------------------------ |
| Lian Zhu | Backend: Express + SQLite REST API, tests, deployment setup  |
| Roy Doan | Frontend: React + Vite pages, forms, styling, progress chart |

More detail on each part is in [backend/README.md](backend/README.md) and the
frontend README.

## Features

- Create, edit and delete workouts (name, date, optional notes)
- Add, edit and delete sets on a workout (exercise, weight in lb, reps), including
  several sets at once
- Starter exercises (Bench Press, Squat, Deadlift and more), and the API can add
  your own with `POST /api/exercises`
- Progress page: chart of your heaviest set per workout for a lift, plus your
  personal record and per-workout volume
- Input is checked on both the frontend and the backend, and the API returns
  clear `400` / `404` / `409` errors
- Create custom exercises with a name and optional muscle group

## Tech stack

- **Frontend:** React 19, Vite, Chart.js
- **Backend:** Node.js, Express 5, SQLite through better-sqlite3
- **Tests:** Node's built-in test runner (`node --test`)
- **Hosting:** Render (one web service runs the API and serves the built site)

## Project layout

```
.
├── backend/        Express API + SQLite database code and tests
├── frontend/       React + Vite app
├── documentation/  Project plan and journal
└── package.json    Root scripts to build and run the whole app
```

## Run it locally

You need Node.js 20.19 or newer (Render uses Node 22).

### 1. Install

```bash
npm install --prefix backend
npm install --prefix frontend
```

### 2. Dev mode (two terminals)

Backend API on `http://localhost:3000`:

```bash
cd backend
npm run dev
```

Frontend on the URL Vite prints (usually `http://localhost:5173`). Vite forwards
every `/api` request to the backend on port 3000:

```bash
cd frontend
npm run dev
```

The first run creates `backend/liftlog.db` and adds the starter exercises.

### 3. Run the whole app on one port

This is how it runs on Render. From the repo root:

```bash
npm run build
npm start
```

Open `http://localhost:3000`. Express serves the API and the built site together.

### 4. Tests and checks

```bash
npm test                      # backend tests (from the repo root)
npm run lint --prefix frontend
```

## Root scripts

| Script          | What it does                                                                        |
| --------------- | ----------------------------------------------------------------------------------- |
| `npm run build` | Installs backend and frontend packages and builds the frontend into `frontend/dist` |
| `npm start`     | Starts the Express server, which serves the API and `frontend/dist`                 |
| `npm test`      | Runs the backend tests                                                              |

## Environment variables

| Name      | Default              | What it does                    |
| --------- | -------------------- | ------------------------------- |
| `PORT`    | `3000`               | Port the server listens on      |
| `DB_PATH` | `backend/liftlog.db` | Where the SQLite file is stored |

## REST API

All routes are under `/api` and send and receive JSON.

| Method | Route                         | What it does                                    |
| ------ | ----------------------------- | ----------------------------------------------- |
| GET    | `/api/health`                 | Health check, returns `{ "ok": true }`          |
| GET    | `/api/workouts`               | List workouts (newest first)                    |
| POST   | `/api/workouts`               | Create a workout                                |
| GET    | `/api/workouts/:id`           | One workout with its sets                       |
| PUT    | `/api/workouts/:id`           | Update a workout                                |
| DELETE | `/api/workouts/:id`           | Delete a workout and its sets                   |
| POST   | `/api/workouts/:id/sets`      | Add a set to a workout                          |
| PUT    | `/api/sets/:id`               | Update a set                                    |
| DELETE | `/api/sets/:id`               | Delete a set                                    |
| GET    | `/api/exercises`              | List exercises                                  |
| POST   | `/api/exercises`              | Add a custom exercise                           |
| GET    | `/api/exercises/:id/progress` | Chart data and personal record for one exercise |

Request bodies, response shapes and error codes are in
[backend/README.md](backend/README.md).

## Deploy on Render

One Render Web Service runs the whole app from this repo:

- **Root directory:** leave blank (repo root)
- **Build command:** `npm run build`
- **Start command:** `npm start`
- **Environment:** `NODE_VERSION=22`, `DB_PATH=data/liftlog.db`
- **Health check path:** `/api/health`

Render sets `PORT` itself. On the free plan the disk isn't kept, so logged
workouts are wiped when the service restarts, redeploys or wakes up from sleep.
The starter exercises are added back automatically every time it starts.

## Outside libraries

| Library                                                                                         | Used for                                                |
| ----------------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| [Express](https://expressjs.com/)                                                               | Backend web server and routing                          |
| [better-sqlite3](https://github.com/WiseLibs/better-sqlite3)                                    | SQLite database driver                                  |
| [cors](https://github.com/expressjs/cors)                                                       | Lets the Vite dev server call the API from another port |
| [React](https://react.dev/)                                                                     | Frontend UI                                             |
| [Vite](https://vite.dev/) + [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react) | Frontend dev server and build                           |
| [Chart.js](https://www.chartjs.org/)                                                            | Progress chart                                          |
| [ESLint](https://eslint.org/) (with react-hooks and react-refresh plugins)                      | Frontend linting                                        |
