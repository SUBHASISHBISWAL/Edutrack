# 🚀 Getting Started

This guide walks you through setting up **EduTrack** for local development.

> ⬅️ Back to [README](../README.md) • Related: [Architecture](./ARCHITECTURE.md) · [API Reference](./API.md)

---

## 1. Prerequisites

| Requirement | Recommended Version | Notes |
|-------------|---------------------|-------|
| **Python** | 3.12 (3.11–3.13 supported) | Backend runtime |
| **Node.js** | 20 LTS or newer | Frontend runtime |
| **PostgreSQL** | 14+ (tested on 17) | Database server |
| **Git** | latest | Version control |

> ⚠️ Python 3.14 works but some binary wheels may lag; **3.12 is the safe choice**.

---

## 2. Clone the Repository

```bash
git clone <your-repo-url>
cd student-management-system
```

---

## 3. Database Setup

Create the database referenced by the backend (`studentdb`):

```bash
# Using the PostgreSQL CLI
createdb -U postgres studentdb
```

Or via `psql`:

```sql
CREATE DATABASE studentdb;
```

The application **auto-creates all tables** on startup — no manual migration is
required.

---

## 4. Backend Setup

```bash
cd backend

# Create & activate a virtual environment
py -3.12 -m venv .venv
.\.venv\Scripts\Activate.ps1     # Windows PowerShell
# source .venv/bin/activate      # macOS / Linux

# Install dependencies
python -m pip install --upgrade pip
pip install -r requirements.txt
```

### Environment variables

Create `backend/.env`:

```env
DATABASE_URL=postgresql://postgres:postgres123@localhost:5432/studentdb
SECRET_KEY=change-me-to-a-long-random-string
```

| Variable | Required | Description |
|----------|----------|-------------|
| `DATABASE_URL` | ✅ | SQLAlchemy PostgreSQL connection string |
| `SECRET_KEY` | ⭕ | JWT signing key (falls back to a default if unset) |

### Run the API

```bash
uvicorn app.main:app --reload --port 8000
```

- Root: <http://localhost:8000/>
- Interactive docs (Swagger UI): <http://localhost:8000/docs>
- Alternative docs (ReDoc): <http://localhost:8000/redoc>

> 💡 If `uvicorn` fails with a "launcher" error, the venv was copied/moved.
> Run it as a module instead: `python -m uvicorn app.main:app --reload`.

---

## 5. Frontend Setup

```bash
cd frontend
npm install
```

Create `frontend/.env`:

```env
VITE_API_URL=http://localhost:8000
```

Run the dev server:

```bash
npm run dev
```

The app is served at <http://localhost:5173> (CORS is pre-configured for this origin).

### Frontend scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start the Vite dev server |
| `npm run build` | Type-check and build for production |
| `npm run preview` | Preview the production build |
| `npm run lint` | Run ESLint |

---

## 6. Create Your First Admin

The system allows exactly **one** admin, created via the signup endpoint:

```bash
curl -X POST http://localhost:8000/signup \
  -H "Content-Type: application/json" \
  -d "{\"name\":\"Admin\",\"email\":\"admin@edutrack.com\",\"password\":\"Admin@123\",\"role\":\"admin\"}"
```

Then log in through the frontend or via `POST /login`. Students are created by
the admin and receive a temporary password they must change on first login.

---

## 7. Troubleshooting

| Symptom | Cause & Fix |
|---------|-------------|
| `uvicorn` launcher error | venv was moved — use `python -m uvicorn ...` or recreate the venv |
| `could not connect to server` | PostgreSQL not running or wrong `DATABASE_URL` |
| `database "studentdb" does not exist` | Create it (see step 3) |
| CORS errors in browser | Frontend must run on `http://localhost:5173` |
| `401 Unauthorized` | Missing/expired JWT — log in again |

---

Next: read the **[Architecture](./ARCHITECTURE.md)** or jump into the
**[API Reference](./API.md)**.
