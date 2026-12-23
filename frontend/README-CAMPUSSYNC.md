# CampusSync frontend starter

## What this setup includes
- React + Vite frontend.
- Tailwind CSS v4 through `@tailwindcss/vite`.
- React Router, Axios and Lucide icons.
- Login integration with the existing backend routes `POST /api/auth/login` and `GET /api/auth/me`.
- Venue listing integration with `GET /api/venues`.
- Role-aware navigation and protected Approval Inbox / Admin pages.
- Starter pages for the event calendar, requests, approvals, tasks and admin workspace.

## Run it
1. Start the backend in a separate terminal. It should be listening at `http://localhost:5000`.
2. From this `frontend` folder run `npm run dev`.
3. Open the local URL printed by Vite (normally `http://localhost:5173`).

## Backend response assumption
The login route is expected to return a JWT token under `token` or `accessToken`, and preferably a user object under `user`. If it does not return the user object, the frontend requests `GET /api/auth/me` using the token. The `/me` response should include the user object and a `role` property.

If the backend uses a different response shape, update `extractToken` or `extractUser` in `src/context/AuthContext.jsx` to match the actual response.

## API work still required
Only the login/profile routes and venue GET route are connected here. The other screens are honest UI scaffolds; their backend event, approval and task endpoints were not present in the project details available during this setup, so no endpoint names or database fields have been guessed.

## Important
- Keep passwords and JWT secrets in the backend `.env`; do not put secrets in the frontend.
- The frontend `.env` contains only the public API base URL.
