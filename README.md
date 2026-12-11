# TaskFlow — Project & Task Management

TaskFlow is a responsive project and task management app built with React, Express, and MongoDB. Create projects, track task status and priority, find work with filters, and review live dashboard statistics calculated from saved records.

## What it solves

Small teams often spread deadlines and progress across notes and spreadsheets. TaskFlow keeps project timelines, task status, priorities, and due dates together, with an overview of completed, active, pending, and overdue work.

## Features

- Dashboard statistics, completion rate, overdue count, recent tasks, and project progress from the API.
- Create, edit, search, filter, paginate, and delete projects.
- Project detail views with associated tasks and calculated progress.
- Create, edit, filter, sort, paginate, and delete tasks.
- Overdue task highlighting and server-side overdue filtering.
- Form validation, confirmation dialogs, loading/error/empty states, and success notifications.
- Responsive navigation and layouts for desktop and mobile.
- Centralized API errors and request validation.

There is no authentication or authorization. This is a single-workspace assessment application and should not be exposed publicly with sensitive data.

## Technology

- **Client:** React 19, Vite, JavaScript, Tailwind CSS 4, React Router, Axios, Lucide.
- **Server:** Node.js, Express 5, Mongoose 9, Zod 4, dotenv, CORS.
- **Database:** MongoDB Atlas (connection string supplied through a local environment file).

## Architecture

```text
client/
  src/
    components/     Shared layout, forms, tables, dialogs, feedback
    context/        Toast notifications
    pages/          Dashboard, projects, project details, tasks
    services/       Axios API client and endpoint functions
    utils/          Date and display formatting
server/
  config/           MongoDB connection
  controllers/      HTTP request handlers
  middleware/       Request validation and centralized errors
  models/           Mongoose Project and Task schemas
  routes/           REST route definitions
  services/         Database operations and dashboard aggregation
  test/             Automated API and validation tests
  validation/       Zod request schemas
  utils/            Shared errors and date validation
```

## Data model

**Project** stores `name`, `description`, `startDate`, `endDate`, `status`, and timestamps. Project progress and task count are derived from associated tasks, not stored as stale values.

**Task** stores `title`, `description`, `projectId` (a required MongoDB ObjectId reference), `priority`, `status`, `startDate`, `dueDate`, and timestamps. Indexes support project/status/due-date queries.

Project statuses: `Planning`, `In Progress`, `Completed`, `On Hold`. Task statuses: `Pending`, `In Progress`, `Completed`. Priorities: `Low`, `Medium`, `High`. Deleting a project also deletes its associated tasks.

## API

All routes are prefixed with `/api`. Successful responses use `{ "success": true, "data": ... }`; list responses also include pagination metadata. Errors use `{ "success": false, "error": { "message": "...", "details": [...] } }` where applicable.

| Method | Path | Purpose |
|---|---|---|
| `GET` | `/health` | API liveness and database connection state |
| `POST` | `/projects` | Create a project |
| `GET` | `/projects` | List/search/filter projects (`search`, `status`, `page`, `limit`) |
| `GET` | `/projects/:id` | Get a project and calculated progress |
| `PUT` | `/projects/:id` | Replace project fields |
| `DELETE` | `/projects/:id` | Delete project and associated tasks |
| `POST` | `/tasks` | Create a task |
| `GET` | `/tasks` | List/search/filter tasks (`search`, `projectId`, `priority`, `status`, `overdue`, `sortBy`, `sortOrder`, `page`, `limit`) |
| `GET` | `/tasks/:id` | Get a task |
| `PUT` | `/tasks/:id` | Replace task fields |
| `DELETE` | `/tasks/:id` | Delete a task |
| `GET` | `/dashboard/stats` | Live workspace statistics and recent records |

Pagination defaults to page 1 and 50 records; `limit` is capped at 100. Task `sortBy` accepts `dueDate`, `createdAt`, `title`, or `priority`.

## Requirements and local setup

Install Node.js 22+ and npm. Create a MongoDB Atlas database and database user, then allow your development machine in the Atlas network access list. Keep the connection string private.

From the repository root, open two PowerShell terminals.

**Terminal 1 — API**

```powershell
cd .\server
Copy-Item .env.example .env
notepad .env
npm install
npm run dev
```

Set `MONGODB_URI` in `server\.env` to your Atlas connection string and keep `CLIENT_ORIGIN=http://localhost:5173` for the Vite client. Replace `<username>`, `<password>`, `<cluster>`, and `<database>` in the example; URL-encode special characters in credentials.

**Terminal 2 — client**

```powershell
cd .\client
Copy-Item .env.example .env
npm install
npm run dev
```

Open the Vite URL printed in the terminal (normally `http://localhost:5173`). `VITE_API_BASE_URL` defaults to `http://localhost:5000/api`; set it in `client\.env` only if the API runs elsewhere. Restart Vite after changing environment variables.

Check `http://localhost:5000/api/health` to see API liveness and MongoDB connection state. The API intentionally exits with an explicit error if `MONGODB_URI` is missing or the database cannot be reached.

## Checks

```powershell
cd .\server
npm test

cd ..\client
npm run lint
npm run build
```

Backend tests cover the health response, request validation, malformed/nonexistent IDs, and date-only calendar validation. An integration suite exercises CRUD, filtering, project/task references, cascade deletion, and dashboard aggregation against an ephemeral MongoDB instance (`mongodb-memory-server` downloads its database binary on first use). This verifies the API and Mongoose behavior, but does not verify a specific Atlas account or network configuration.

## Screenshots

The screenshots show the running app with records created through the UI and backed by the integration-test in-memory MongoDB instance. They are illustrative test data; the app does not seed this data on startup.

![Desktop dashboard](./dashboard.png)

The mobile navigation, search, and status filters were also exercised at a 390px viewport during the browser smoke test.

## Code0 development record

The Code0 VS Code extension is installed, but no Code0 prompt was completed for this implementation. The VS Code permission request remained pending while the editor reported active user input, so no Code0 prompts, suggestions, independent checks, or edits are claimed here. The assessment calls for 3–5 real Code0 development activities; complete and record them before submission.

## Known limitations

- No authentication, authorization, user management, task assignees, or multi-workspace isolation.
- MongoDB Atlas credentials and network access must be configured locally.
- MongoDB Atlas credentials and network access were not available in this session; the API was exercised against the test-only in-memory MongoDB instance instead.
- The required 3–5-activity Code0 development record is incomplete.

## Repository hygiene

Root `.gitignore` excludes dependencies, build output, and environment secrets while allowing `.env.example` files. Never commit `.env` or database credentials.
