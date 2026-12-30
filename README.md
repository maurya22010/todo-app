# TaskFlow — Full-Stack MERN Todo Application

A production-ready **MERN Todo Application** featuring separate **User** and **Admin** panels, JWT authentication in HTTP-only cookies with automatic refresh-token rotation, Google OAuth 2.0, MongoDB Atlas, Multer profile image uploads, analytics charts, and light/dark mode.

## Features

### User Panel
- Registration, Login, Logout, and Google OAuth 2.0 sign-in/sign-up
- Dashboard with live todo statistics (Total, Completed, In Progress, Pending) and completion progress bar
- Full Todo CRUD (title, description, priority, status, due date)
- Search, filter (status, priority), sort, pagination, and Card/Table view toggle
- Profile management with live image preview, upload/replace/remove avatar, edit details, and change password

### Admin Panel (Role-Based Access Control)
- Analytics Dashboard powered by MongoDB aggregations & Recharts (7-day activity trend, status distribution, priority breakdown)
- Manage Users: search, filter by role/status, view details & todo stats, edit user, activate/deactivate, delete (cascades todos)
- Manage User Todos: search, filter by user/status/priority, view details, edit, update status, delete
- Admin Profile management

### Security & Authentication
- Access token (1h) & Refresh token (24h) stored exclusively in **HTTP-only cookies** (`httpOnly: true`, environment-aware `secure` and `sameSite`)
- Refresh-token rotation backed by MongoDB `RefreshSession` collection (SHA-256 hashed tokens with TTL index)
- Server-side Google ID token verification via `google-auth-library`
- bcrypt password hashing, Helmet, CORS with credentials, rate limiting on auth APIs, NoSQL operator sanitization, Zod request validation, and Multer image type/size validation

## Project Structure

```text
todo-app/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── scripts/seed.js
│   ├── services/
│   ├── uploads/
│   ├── utils/
│   ├── app.js
│   ├── server.js
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── layouts/
│   │   ├── pages/
│   │   │   ├── auth/
│   │   │   ├── user/
│   │   │   └── admin/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── utils/
│   │   └── App.jsx
│   └── .env.example
├── .gitignore
└── README.md
```

## Quick Start

### 1. Backend
```bash
cd backend
npm install
cp .env.example .env   # Fill in MONGO_URI, JWT secrets, Google OAuth credentials
npm run seed           # Optional: creates demo Admin & User accounts
npm run dev            # Runs on http://localhost:5000
```

### 2. Frontend
```bash
cd frontend
npm install
cp .env.example .env   # Set VITE_API_URL and VITE_GOOGLE_CLIENT_ID
npm run dev            # Runs on http://localhost:5173
```

### Seeded Demo Accounts (after `npm run seed`)
- **Admin:** `admin@taskflow.com` / `AdminPassword123!`
- **User:** `alex@taskflow.com` / `UserPassword123!`

## API Overview

- **Auth:** `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/google`, `POST /api/auth/refresh`, `POST /api/auth/logout`, `GET /api/auth/me`
- **User:** `GET /api/users/profile`, `PUT /api/users/profile`, `PUT /api/users/profile-image`, `PUT /api/users/change-password`
- **Todos:** `POST /api/todos`, `GET /api/todos`, `GET /api/todos/:id`, `PUT /api/todos/:id`, `PATCH /api/todos/:id/status`, `DELETE /api/todos/:id`
- **Admin:** `GET /api/admin/dashboard`, `GET /api/admin/users`, `GET /api/admin/users/:id`, `PUT /api/admin/users/:id`, `PATCH /api/admin/users/:id/status`, `DELETE /api/admin/users/:id`, `GET /api/admin/todos`, `GET /api/admin/todos/:id`, `PUT /api/admin/todos/:id`, `DELETE /api/admin/todos/:id`
