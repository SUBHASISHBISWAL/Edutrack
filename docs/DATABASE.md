# 🗄️ Database Schema

EduTrack uses **PostgreSQL** with **SQLAlchemy 2** ORM models. Tables are created
automatically on application startup via `Base.metadata.create_all`.

> ⬅️ Back to [README](../README.md) • Related: [Architecture](./ARCHITECTURE.md) · [API Reference](./API.md)

---

## Entity Relationship Overview

```
┌──────────────────┐          1 : 1          ┌──────────────────┐
│      users       │◀───────────────────────▶│     profiles     │
│                  │   profiles.user_id FK    │                  │
│  id (PK)         │   (ON DELETE CASCADE)    │  id (PK)         │
│  email (unique)  │                          │  user_id (FK)    │
└──────────────────┘                          └──────────────────┘
        ▲
        │ linked by matching `email`
        │ (application-level, not a FK)
        ▼
┌──────────────────┐
│     students     │
│  id (PK)         │
│  email (unique)  │
└──────────────────┘
```

> ℹ️ `users` ↔ `profiles` is a true foreign-key relationship. `users` ↔ `students`
> are linked at the **application level by matching email** (there is no DB-level
> foreign key between them).

---

## Table: `users`

Stores all authenticatable accounts (both admins and students).

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | Integer | PK, indexed | Unique identifier |
| `name` | String | not null | Full name |
| `email` | String | unique, indexed, not null | Login identifier |
| `password` | String | not null | bcrypt hash |
| `role` | String | not null, default `student` | `admin` or `student` |
| `is_active` | Boolean | not null, default `true` | Account enabled/disabled |
| `must_change_password` | Boolean | not null, default `false` | Forces password change |
| `is_first_login` | Boolean | not null, default `false` | First-login flag |

**Relationships:** one-to-one with `profiles` (cascade delete).

---

## Table: `students`

Stores student academic records.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | Integer | PK, indexed | Unique identifier |
| `student_id` | String | unique, not null | Human-readable roll/ID (e.g. `STU1001`) |
| `name` | String | not null | Full name |
| `email` | String | unique, not null | Links to `users.email` |
| `course` | String | not null | Enrolled course |
| `department` | String | nullable | Department |
| `age` | Integer | not null | Age (validated 1–120) |

---

## Table: `profiles`

Extended profile data for every user.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | Integer | PK, indexed | Unique identifier |
| `user_id` | Integer | FK → `users.id`, unique, not null, `ON DELETE CASCADE` | Owner |
| `photo` | String | nullable | Path to uploaded image (`/static/uploads/...`) |
| `phone` | String | nullable | Contact number |
| `address` | String | nullable | Postal address |
| `gender` | String | nullable | Gender |
| `dob` | String | nullable | Date of birth |
| `course` | String | nullable | Course (synced for students) |
| `department` | String | nullable | Department |
| `skills` | String | nullable | Comma-separated skills |
| `about` | String | nullable | Bio / summary |

---

## Data Integrity Rules

- **Unique email** across `users` and separately across `students`.
- **One admin only** — enforced at the application layer (`/signup`).
- **Cascade delete** — deleting a user removes their profile automatically.
- **Email sync** — updating a student''s email updates the linked user; deleting a
  student deletes the linked user (and vice-versa via the user-delete endpoint).

---

## Resetting the Schema

A helper script drops and recreates all tables (destroys data):

```bash
cd backend
python reset_db.py
```

> ⚠️ **Destructive.** Only use in development.

---

Next: review the **[API Reference](./API.md)** to see how these tables are exposed.
