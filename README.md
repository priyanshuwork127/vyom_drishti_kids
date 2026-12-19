# Vyom Drishti

Vyom Drishti is a space-science learning application with a React/Vite frontend and an Express/MongoDB backend.

## Project layout

- `frontend/` — React application, static assets, Vite configuration, and frontend dependencies.
- `backend/` — Express API, MongoDB models/configuration, routes, middleware, and backend utilities.

## Frontend

Install dependencies and start the Vite development server from the repository root:

```sh
npm --prefix frontend ci
npm --prefix frontend run dev
```

The frontend is served at `http://localhost:5173` by default. To use a different API origin, copy `frontend/.env.example` to `frontend/.env` and set `VITE_API_BASE_URL`. Only public API origins belong in Vite variables; never place backend credentials or secrets in `VITE_*` variables.

Build and lint the frontend with:

```sh
npm --prefix frontend run build
npm --prefix frontend run lint
```

## Backend

Install backend dependencies and start the API from the repository root:

```sh
npm --prefix backend ci
npm --prefix backend start
```

Configure backend-only values in `backend/.env` using `backend/.env.example` as a reference. Do not commit `.env` files. The API listens on port `5000` by default and allows the frontend origin `http://localhost:5173` unless `CLIENT_ORIGIN` is configured.
