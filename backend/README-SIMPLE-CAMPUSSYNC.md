# Simplified CampusSync

## Roles
- `coordinator`: creates/publishes events, creates tasks, assigns tasks only to volunteers, and monitors task progress.
- `volunteer`: views tasks assigned to them and updates only their own task status.
- `student`: read-only access to published events and venues.
- `admin`: technical account used to create accounts through the existing `POST /api/auth/users` route. No operational admin dashboard.

## Main API routes
- `POST /api/auth/login`
- `GET /api/auth/me`
- `POST /api/auth/users` (admin only)
- `GET /api/events` (all authenticated roles; published events)
- `GET /api/events/manage` (coordinator only)
- `POST /api/events` (coordinator only; publishes immediately)
- `PUT /api/events/:id` and `DELETE /api/events/:id` (coordinator's own events)
- `GET /api/tasks` (coordinator's created tasks or volunteer's assigned tasks)
- `GET /api/tasks/volunteers` (coordinator only)
- `POST /api/tasks` (coordinator only; assignee must be a volunteer)
- `PATCH /api/tasks/:id/status` (assigned volunteer only)
- `GET /api/venues` (all authenticated roles)

## Existing accounts and role migration
Changing `utils/roles.js` prevents creation of new users with removed roles, but it does not change roles already stored in MongoDB. Existing `faculty`, `hod`, `principal`, `lead`, `venueOffice` accounts must be reassigned to `coordinator`, `volunteer`, or `student` using MongoDB Compass or a controlled migration. Do not delete existing users or event/task records as part of this frontend/backend simplification.

## Start
Backend: `npm run dev` from `backend`.
Frontend: `npm run dev` from `frontend`.
