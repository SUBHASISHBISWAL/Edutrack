# 📓 Changelog

All notable changes to **EduTrack** are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

> ⬅️ Back to [README](./README.md) • See also: [Contributing](./docs/CONTRIBUTING.md)

---

## [Unreleased]

### Added
- Project documentation suite under `docs/` (Getting Started, Architecture,
  API Reference, Database Schema, Contributing).
- Root `README.md` documentation hub with cross-linked guides.
- `backend/requirements.txt` generated from source-code imports.
- Root `.gitignore` covering Python, Node, environment secrets, and editor files.

---

## [1.0.0] — 2026-07-12

Initial release of the EduTrack Student Management System.

### Added

**Authentication & Authorization**
- JWT-based authentication (`HS256`, 24-hour expiry) with bcrypt password hashing.
- Role-based access control with `admin` and `student` roles.
- Single-admin signup (`POST /signup`); student self-registration disabled.
- Login (`POST /login`) and current-user (`GET /me`) endpoints.
- Forced password change for students on first login.

**Student Management**
- Full CRUD for students (`/students`) with admin-only create/update/delete.
- Case-insensitive search across name, email, course, ID, and department.
- Owner/admin access control on individual student records.
- Automatic sync between student records and linked user accounts.

**User Administration**
- List users (`GET /users`).
- Activate/deactivate accounts (`PATCH /users/{id}/status`).
- Admin password reset with auto-generated temporary passwords
  (`POST /users/{id}/reset-password`).
- Safeguards preventing admins from deleting/deactivating themselves.

**Profiles**
- View and update profiles (`GET`/`PUT /profile`).
- Profile image upload with type validation (`POST /profile/upload-image`).
- Self-service password change with strength validation
  (`POST /profile/change-password`).

**Platform**
- FastAPI backend with SQLAlchemy 2 ORM and PostgreSQL.
- Pydantic v2 schemas with custom email and field validators.
- Structured JSON request logging via `structlog` with per-request timing.
- CORS configured for the Vite frontend (`http://localhost:5173`).
- Static file serving for uploaded images under `/static`.

**Frontend**
- React 19 + TypeScript + Vite single-page application.
- Auth context, protected routes, and Axios API client with JWT interceptor.
- Pages for login, signup, dashboard, student management, profiles, user
  management, and settings.

**Tooling**
- `reset_db.py` schema reset utility.
- `verify_forced_change.py` end-to-end auth/RBAC verification script.

---

<!-- Link references -->
[Unreleased]: https://example.com/compare/v1.0.0...HEAD
[1.0.0]: https://example.com/releases/tag/v1.0.0
