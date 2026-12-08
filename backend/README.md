# LiftLog Backend

Express + SQLite (better-sqlite3) REST API for LiftLog.

## Run it

```bash
cd backend
npm install
npm run dev     # restarts on file changes
```

The API runs on `http://localhost:3000`. A `liftlog.db` file is created on first run
and seeded with a few exercises.

## Routes

| Method | Route                     | What it does                 |
| ------ | ------------------------- | ---------------------------- |
| GET    | `/api/workouts`           | List workouts (newest first) |
| POST   | `/api/workouts`           | Create a workout             |
| GET    | `/api/workouts/:id`       | One workout + its sets       |
| PUT    | `/api/workouts/:id`       | Update a workout             |
| DELETE | `/api/workouts/:id`       | Delete a workout + its sets  |
| POST   | `/api/workouts/:id/sets`  | Add a set to a workout       |
| PUT    | `/api/sets/:id`           | Update a set                 |
| DELETE | `/api/sets/:id`           | Delete a set                 |
| GET    | `/api/exercises`          | List exercises               |
| POST   | `/api/exercises`          | Add a custom exercise        |
| GET    | `/api/exercises/:id/progress` | Chart data + PR for a lift |

Workout body: `{ "name": "Push Day", "date": "2026-11-16", "notes": "optional" }`

Set body: `{ "exercise_id": 1, "reps": 10, "weight": 135 }` (weight in lb; numbers can also be sent as strings)

Adding or updating a set returns it in the same shape as the sets below (`201` on add, `204` on delete).
Bad reps, weight or `exercise_id`, or an exercise that doesn't exist, returns `400`; a missing workout or set returns `404`.

`GET /api/workouts/:id` returns the same shape as the frontend sample data:

```json
{ "id": 1, "name": "Push Day", "date": "2026-11-16", "notes": "",
  "sets": [{ "id": 1, "exercise": "Bench Press", "exercise_id": 1, "weight": 135, "reps": 10 }] }
```

Exercise body: `{ "name": "Romanian Deadlift", "muscle_group": "Legs" }` (`muscle_group` is optional).
Adding one returns `201` with the new exercise (`{ "id": 6, "name": "Romanian Deadlift", "muscle_group": "Legs" }`).
A missing or too-long name returns `400`; a name that already exists (any capitalization) returns `409`.

`GET /api/exercises/:id/progress` returns one chart point per workout (oldest first) and the
best set ever logged (heaviest weight, then most reps). `history` is `[]` and `record` is `null`
if the exercise has no sets yet. A bad id returns `400`; an exercise that doesn't exist returns `404`.

```json
{ "exercise": { "id": 1, "name": "Bench Press", "muscle_group": "Chest" },
  "history": [{ "workout_id": 2, "date": "2026-11-16", "weight": 145, "reps": 8, "sets": 2, "volume": 2510 }],
  "record": { "set_id": 5, "workout_id": 1, "date": "2026-11-20", "weight": 155, "reps": 5 } }
```

Each history point's `weight` and `reps` are that workout's heaviest set; `volume` is weight x reps
summed over its `sets`.

## Tests

```bash
npm test
```

## TODO

- [x] `POST /api/workouts/:id/sets`, `PUT /api/sets/:id`, `DELETE /api/sets/:id`
- [x] `GET /api/exercises/:id/progress` (chart data + PR)
- [x] Tests
- [ ] Accounts / JWT (optional, if time)
