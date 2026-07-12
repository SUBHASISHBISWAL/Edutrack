<div align="center">

# 🎓 EduTrack — Student Management System

**A full-stack student management platform with role-based access, secure JWT authentication, and student lifecycle management.**

[![Backend](https://img.shields.io/badge/Backend-FastAPI-009688?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![Frontend](https://img.shields.io/badge/Frontend-React%2019-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Database](https://img.shields.io/badge/Database-PostgreSQL-4169E1?logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](#-license)
[![Version](https://img.shields.io/badge/Version-1.0.0-blue.svg)](./CHANGELOG.md)

</div>

---

## 📖 Overview

**EduTrack** is a REST-API-driven Student Management System. It lets a single
administrator manage student records, user accounts, and profiles, while
students can log in, manage their own profile, and update academic details.
Authentication is handled with JSON Web Tokens (JWT), passwords are hashed with
bcrypt, and access is governed by role-based access control (RBAC).

---

## ✨ Key Features

- 🔐 **JWT Authentication** — secure login with bcrypt-hashed passwords
- 👥 **Role-Based Access Control** — `admin` and `student` roles
- 🎓 **Student Management** — full CRUD, search, and filtering (admin)
- 🧑‍💼 **User Administration** — activate/deactivate accounts, reset passwords
- 🪪 **Profile Management** — editable profiles with image upload
- 🔁 **Forced Password Change** — students must change temporary passwords on first login
- 📝 **Structured Logging** — JSON request logs via `structlog`

---

## 🧱 Tech Stack

| Layer | Technologies |
|-------|--------------|
| **Backend** | Python, FastAPI, SQLAlchemy 2, Pydantic 2, Uvicorn |
| **Auth** | PyJWT, bcrypt |
| **Database** | PostgreSQL (via psycopg2) |
| **Frontend** | React 19, TypeScript, Vite, React Router, Axios |
| **Tooling** | ESLint, structlog, python-dotenv |

---

## 🚀 Quick Start

```bash
# 1. Backend
cd backend
py -3.12 -m venv .venv
.\.venv\Scripts\Activate.ps1          # Windows PowerShell
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000

# 2. Frontend (in a second terminal)
cd frontend
npm install
npm run dev
```

- API: <http://localhost:8000>  •  Docs (Swagger): <http://localhost:8000/docs>
- Frontend: <http://localhost:5173>

> Full setup, prerequisites, and troubleshooting are in
> **[Getting Started](./docs/GETTING_STARTED.md)**.

---

## 📚 Documentation

| Document | Description |
|----------|-------------|
| 🚀 [Getting Started](./docs/GETTING_STARTED.md) | Prerequisites, installation, configuration, and running the app |
| 🏛️ [Architecture](./docs/ARCHITECTURE.md) | System design, project structure, and request flow |
| 🔌 [API Reference](./docs/API.md) | Every endpoint, request/response shapes, and status codes |
| 🗄️ [Database Schema](./docs/DATABASE.md) | Tables, columns, relationships, and constraints |
| 🤝 [Contributing](./docs/CONTRIBUTING.md) | Workflow, coding standards, and commit conventions |
| 📓 [Changelog](./CHANGELOG.md) | Version history and release notes |

---

## 🗂️ Repository Structure

```
student-management-system/
├── backend/              # FastAPI application
│   ├── app/
│   │   ├── models/       # SQLAlchemy ORM models
│   │   ├── schemas/      # Pydantic request/response models
│   │   ├── routes/       # API route handlers
│   │   ├── utils/        # Auth helpers (JWT, hashing)
│   │   ├── database.py   # DB engine & session
│   │   └── main.py       # App entry point
│   └── requirements.txt
├── frontend/             # React + TypeScript client
│   └── src/
│       ├── components/   # Reusable UI components
│       ├── pages/        # Route-level views
│       ├── context/      # Auth context
│       └── services/     # API clients
├── docs/                 # 📚 Project documentation
├── CHANGELOG.md          # Version log
└── README.md            # You are here
```

---

## 📄 License

Released under the **MIT License**.

---

<div align="center">
<sub>Built with ❤️ using FastAPI &amp; React • See the <a href="./CHANGELOG.md">Changelog</a> for release history</sub>
</div>
