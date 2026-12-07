# FoodBridge Backend Integration Guide

The frontend keeps all HTTP communication isolated inside `src/services/` using an Axios instance configured in `src/services/api.js`.

## Environment Configuration

Edit `frontend/.env`:

```env
VITE_API_BASE_URL=http://localhost:5000/api
VITE_USE_MOCK_DATA=true
```

When your teammate's Express + MongoDB backend is ready, set:

```env
VITE_USE_MOCK_DATA=false
```

## Proposed API Endpoints (For Discussion With Backend Developer)

These endpoint paths are proposed drafts implemented in `src/services/` so both teammates can align on final request/response schemas:

### Auth & Users (`src/services/authService.js`)
- `POST /api/auth/login` — Authenticate with `{ email, password }`, return `{ user, token }`
- `POST /api/auth/register` — Register `{ fullName, email, phone, password, address, role }`, return `{ user, token }`
- `POST /api/auth/logout` — Clear session / invalidate token
- `PUT /api/auth/profile` — Update logged-in user's profile
- `GET /api/users` — (Admin) Fetch all registered users
- `PATCH /api/users/:id/status` — (Admin) Update account status (`Active` / `Suspended`)
- `DELETE /api/users/:id` — (Admin) Delete user account

### Donations (`src/services/donationService.js`)
- `GET /api/donations` — Fetch food donations (supports optional query filters)
- `GET /api/donations/:id` — Fetch single donation details
- `POST /api/donations` — (Donor) Create a new surplus food donation
- `PUT /api/donations/:id` — (Donor) Update donation details or status
- `DELETE /api/donations/:id` — (Donor / Admin) Delete donation

### Requests (`src/services/requestService.js`)
- `GET /api/requests` — Fetch donation requests (scoped by role on backend)
- `POST /api/requests` — (NGO) Request a food donation `{ donationId, note }`
- `PATCH /api/requests/:id/approve` — (Donor) Approve NGO request
- `PATCH /api/requests/:id/reject` — (Donor) Reject NGO request

### Volunteer Tasks (`src/services/volunteerService.js`)
- `GET /api/volunteer/tasks` — Fetch assigned delivery tasks
- `POST /api/volunteer/tasks` — Create/assign volunteer pickup task on request approval
- `PATCH /api/volunteer/tasks/:id/accept` — (Volunteer) Accept assigned pickup task
- `PATCH /api/volunteer/tasks/:id/collect` — (Volunteer) Mark food as Collected
- `PATCH /api/volunteer/tasks/:id/deliver` — (Volunteer) Mark food as Delivered
