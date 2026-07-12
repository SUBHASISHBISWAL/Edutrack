# 🏛️ Architecture

An overview of EduTrack''s system design, structure, and request lifecycle.

> ⬅️ Back to [README](../README.md) • Related: [API Reference](./API.md) · [Database Schema](./DATABASE.md)

---

## 1. High-Level Design

EduTrack follows a classic **client–server** architecture with a decoupled
REST API and a single-page application (SPA) frontend.

```
┌─────────────────┐        HTTPS/JSON        ┌─────────────────────┐        SQL        ┌──────────────┐
│  React SPA      │  ───────────────────────▶│  FastAPI Backend    │ ─────────────────▶│  PostgreSQL  │
│  (Vite, TS)     │◀───────────────────────  │  (Uvicorn ASGI)     │◀───────────────── │   Database   │
│  localhost:5173 │        JWT Bearer         │  localhost:8000     │   SQLAlchemy ORM  │  studentdb   │
└─────────────────┘                           └─────────────────────┘                   └──────────────┘
```

---

## 2. Backend Layers

The backend is organized into clear, single-responsibility layers:

| Layer | Location | Responsibility |
|-------|----------|----------------|
| **Entry point** | `app/main.py` | App creation, CORS, middleware, router registration, table creation |
| **Routes** | `app/routes/` | HTTP endpoints and request handling |
| **Schemas** | `app/schemas/` | Pydantic validation & serialization (DTOs) |
| **Models** | `app/models/` | SQLAlchemy ORM entities (DB tables) |
| **Utils** | `app/utils/auth.py` | JWT creation/decoding, password hashing, RBAC dependencies |
| **Database** | `app/database.py` | Engine, session factory, `get_db` dependency |

### Route modules

| Module | Prefix | Purpose |
|--------|--------|---------|
| `routes/auth.py` | *(none)* | Signup, login, current user (`/me`) |
| `routes/student.py` | `/students` | Student CRUD & search |
| `routes/user.py` | `/users` | User admin: list, delete, status, reset password |
| `routes/profile.py` | `/profile` | Profile view/update, image upload, change password |

---

## 3. Request Lifecycle

```
Client Request
     │
     ▼
CORS Middleware ──────────▶ allows http://localhost:5173
     │
     ▼
RequestLoggingMiddleware ──▶ logs method, path, status, duration (structlog)
     │
     ▼
Route Handler
     │
     ├─▶ Pydantic Schema  ── validates & parses request body
     │
     ├─▶ Auth Dependency  ── get_current_user / get_admin_user (JWT + RBAC)
     │
     ├─▶ get_db           ── yields a SQLAlchemy session
     │
     ├─▶ SQLAlchemy Model ── reads/writes PostgreSQL
     │
     ▼
Response Schema ──────────▶ serialized JSON response
```

---

## 4. Authentication & Authorization

- **Passwords** are hashed with **bcrypt** (`utils/auth.py`).
- **Login** issues a JWT (`HS256`) containing the user''s email (`sub`) and role,
  valid for **24 hours** (`ACCESS_TOKEN_EXPIRE_MINUTES = 1440`).
- **`get_current_user`** decodes the bearer token and loads the user.
- **`get_admin_user`** additionally enforces `role == "admin"` (returns `403` otherwise).
- **Forced password change**: students created by an admin get
  `must_change_password = True` and must change it before normal use.

### Roles

| Role | Capabilities |
|------|--------------|
| `admin` | Full access: manage students, users, statuses, password resets |
| `student` | View/update own profile, change own password, view own record |

> Only **one** admin can exist — `/signup` is blocked once an admin is registered,
> and student self-registration is disabled.

---

## 5. Frontend Structure

```
frontend/src/
├── main.tsx            # App bootstrap
├── App.tsx             # Route definitions
├── context/
│   └── AuthContext.tsx # Global auth state (token, user)
├── components/         # Sidebar, TopNavbar, Modal, Toast, Loader, ProtectedRoute
├── pages/              # Login, Signup, Dashboard, StudentList, StudentForm,
│                       # StudentDetails, Profile, UserManagement, Settings, ...
├── services/
│   ├── api.ts             # Axios instance (baseURL, JWT interceptor)
│   └── studentService.ts  # Student API calls
└── types/              # Shared TypeScript types
```

- **Routing**: `react-router-dom` v7 with `ProtectedRoute` guards.
- **State**: `AuthContext` stores the JWT and current user.
- **HTTP**: `axios` instance attaches the `Authorization: Bearer <token>` header.
- **Icons**: `lucide-react`.

---

## 6. Cross-Cutting Concerns

| Concern | Implementation |
|---------|----------------|
| **Logging** | `structlog` JSON logs with per-request timing middleware |
| **Static files** | `static/uploads/` mounted at `/static` for profile images |
| **Config** | `python-dotenv` loads `.env` (backend), Vite env vars (frontend) |
| **Validation** | Pydantic v2 schemas with custom field validators |

---

Next: explore the **[API Reference](./API.md)** or the **[Database Schema](./DATABASE.md)**.
