# Internship Tracker

Students apply to many internships and lose track of deadlines and progress. This MERN app keeps them in one place.

## Features
- Add, edit and delete applications
- Status tracking: Applied, Assessment, Interview, Offer, Rejected
- Search by company or role, filter by status
- Count per status
- Validation and error handling on client and server

## Technologies
React 18, Vite, Node.js, Express 5, MongoDB, Mongoose, node:test, Supertest

## Architecture
React (port 5173) -> Vite proxy `/api` -> Express (port 5000) -> Mongoose -> MongoDB

    server/src   index.js (startup), app.js (middleware, errors), routes.js, model.js
    server/tests API tests
    client/src   App.jsx (list, filters), Form.jsx, api.js

## API
| Method | Path | Purpose |
|---|---|---|
| GET | /api/applications?status=&q= | List |
| GET | /api/applications/stats | Counts |
| POST | /api/applications | Create |
| PUT | /api/applications/:id | Update |
| DELETE | /api/applications/:id | Delete |

## Setup and run
Needs Node.js 20+ and MongoDB (local or Atlas).

    cd server
    npm install
    cp .env.example .env    # set MONGO_URI if using Atlas
    npm run dev

In a second terminal:

    cd client
    npm install
    npm run dev

Open http://localhost:5173

## Testing
`cd server && npm test` (the first run downloads a temporary MongoDB).

## Known limitations
- No authentication: everyone using the server sees the same data
- No pagination
- No automated frontend tests

## Screenshots
TODO: add screenshots to a `screenshots/` folder and link them here.

## AI development experience
The initial code was generated with Claude. TODO: record 3-5 activities you actually do with Code0.

| Task | How Code0 helped | What I verified myself | Outcome |
|---|---|---|---|
| | | | |
