# 🔌 API Reference

Complete reference for the **EduTrack REST API**.

> ⬅️ Back to [README](../README.md) • Related: [Getting Started](./GETTING_STARTED.md) · [Database Schema](./DATABASE.md)

- **Base URL:** `http://localhost:8000`
- **Interactive docs:** `/docs` (Swagger UI) · `/redoc` (ReDoc)
- **Auth scheme:** `Authorization: Bearer <JWT>`
- **Content type:** `application/json` (except image upload, which is `multipart/form-data`)

---

## Table of Contents

- [Authentication](#authentication)
- [Students](#students)
- [Users (Admin)](#users-admin)
- [Profile](#profile)
- [Common Status Codes](#common-status-codes)

---

## Authentication

### `POST /signup`
Create the **single** admin account. Blocked once an admin exists; student
self-registration is disabled.

**Request body**
```json
{
  "name": "Admin",
  "email": "admin@edutrack.com",
  "password": "Admin@123",
  "role": "admin"
}
```

**Response `201 Created`**
```json
{
  "id": 1,
  "name": "Admin",
  "email": "admin@edutrack.com",
  "role": "admin",
  "is_active": true,
  "must_change_password": false,
  "is_first_login": false
}
```

| Error | When |
|-------|------|
| `403 Forbidden` | Role is not `admin`, or an admin already exists |
| `409 Conflict` | Email already registered |

---

### `POST /login`
Authenticate and receive a JWT.

**Request body**
```json
{ "email": "admin@edutrack.com", "password": "Admin@123" }
```

**Response `200 OK`**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer",
  "must_change_password": false
}
```

| Error | When |
|-------|------|
| `401 Unauthorized` | Incorrect email or password |
| `403 Forbidden` | Account is deactivated |

---

### `GET /me` 🔒
Return the currently authenticated user.

**Response `200 OK`** — `UserResponse` (see [/signup](#post-signup)).

---

## Students

> All endpoints require authentication. Endpoints marked **admin** require the `admin` role.

### `POST /students` 🔒 admin
Create a student. Also creates a linked user account with a **temporary password**
(`must_change_password = true`).

**Request body**
```json
{
  "student_id": "STU1001",
  "name": "Jane Doe",
  "email": "jane@edutrack.com",
  "course": "Computer Science",
  "department": "Engineering",
  "age": 20,
  "password": "Temp@123"
}
```

**Response `201 Created`**
```json
{
  "id": 1,
  "student_id": "STU1001",
  "name": "Jane Doe",
  "email": "jane@edutrack.com",
  "course": "Computer Science",
  "department": "Engineering",
  "age": 20,
  "is_active": true,
  "is_first_login": true
}
```

| Error | When |
|-------|------|
| `403 Forbidden` | Caller is not an admin |
| `409 Conflict` | Email already registered |

---

### `GET /students` 🔒 admin
List all students. Supports search.

**Query parameters**

| Param | Type | Description |
|-------|------|-------------|
| `search` | string (optional) | Case-insensitive match on name, email, course, `student_id`, or department |

**Response `200 OK`** — array of `StudentResponse`.

---

### `GET /students/{student_id}` 🔒
Fetch a single student by numeric ID. Admins can view any student; students can
view only their own record.

**Response `200 OK`** — `StudentResponse`.

| Error | When |
|-------|------|
| `403 Forbidden` | Non-admin accessing another student |
| `404 Not Found` | Student does not exist |

---

### `PUT /students/{student_id}` 🔒 admin
Full update of a student (all fields required). Syncs changes to the linked user
account; if `password` is provided, it is re-hashed.

**Request body** — same shape as [`POST /students`](#post-students).

**Response `200 OK`** — `StudentResponse`.

| Error | When |
|-------|------|
| `404 Not Found` | Student does not exist |
| `409 Conflict` | Email belongs to another user |

---

### `PATCH /students/{student_id}` 🔒
Partial update. Admins can patch any student; students can patch only their own.
Only provided fields are updated.

**Request body (any subset)**
```json
{ "course": "Data Science", "age": 21 }
```

**Response `200 OK`** — `StudentResponse`.

| Error | When |
|-------|------|
| `403 Forbidden` | Non-admin patching another student |
| `404 Not Found` | Student does not exist |
| `409 Conflict` | Email already registered |

---

### `DELETE /students/{student_id}` 🔒 admin
Delete a student and its linked user account.

**Response `204 No Content`**.

| Error | When |
|-------|------|
| `404 Not Found` | Student does not exist |

---

## Users (Admin)

> All endpoints require the `admin` role.

### `GET /users` 🔒 admin
List all user accounts.

**Response `200 OK`** — array of `UserResponse`.

---

### `DELETE /users/{user_id}` 🔒 admin
Delete a user (and their student record if applicable). Admins cannot delete
their own account.

**Response `204 No Content`**.

| Error | When |
|-------|------|
| `400 Bad Request` | Attempting to delete own admin account |
| `404 Not Found` | User does not exist |

---

### `PATCH /users/{user_id}/status` 🔒 admin
Activate or deactivate a user account.

**Request body**
```json
{ "is_active": false }
```

**Response `200 OK`**
```json
{ "message": "User account status updated to False" }
```

| Error | When |
|-------|------|
| `400 Bad Request` | Attempting to deactivate own account |
| `404 Not Found` | User does not exist |

---

### `POST /users/{user_id}/reset-password` 🔒 admin
Reset a user''s password. If `new_password` is omitted/blank, a random 10-char
password is generated. The user is forced to change it on next login.

**Request body (optional)**
```json
{ "new_password": "Temp@2024" }
```

**Response `200 OK`**
```json
{
  "message": "Password reset successfully. Student will be forced to change password on next login.",
  "temporary_password": "Temp@2024"
}
```

| Error | When |
|-------|------|
| `400 Bad Request` | Provided password shorter than 8 characters |
| `404 Not Found` | User does not exist |

---

## Profile

> All endpoints require authentication and act on the **current user''s** profile.

### `GET /profile` 🔒
Return the current user''s profile.

**Response `200 OK`**
```json
{
  "id": 1,
  "user_id": 1,
  "photo": "/static/uploads/abc123.png",
  "phone": "555-0100",
  "address": "123 Main St",
  "gender": "female",
  "dob": "2004-05-01",
  "course": "Computer Science",
  "department": "Engineering",
  "skills": "Python, React",
  "about": "Aspiring software engineer"
}
```

| Error | When |
|-------|------|
| `404 Not Found` | Profile does not exist |

---

### `PUT /profile` 🔒
Update the current user''s profile. Only provided fields change. For students,
updating `course` also syncs the student record.

**Request body (any subset)**
```json
{ "phone": "555-0100", "skills": "Python, React", "about": "..." }
```

**Response `200 OK`** — `ProfileResponse`.

---

### `POST /profile/upload-image` 🔒
Upload a profile image (`multipart/form-data`).

**Form field:** `file` — allowed: `.jpg`, `.jpeg`, `.png`, `.webp`, `.gif`.

```bash
curl -X POST http://localhost:8000/profile/upload-image \
  -H "Authorization: Bearer <token>" \
  -F "file=@avatar.png"
```

**Response `200 OK`** — `ProfileResponse` with updated `photo` path.

| Error | When |
|-------|------|
| `400 Bad Request` | No file, or unsupported file type |
| `404 Not Found` | Profile does not exist |

---

### `POST /profile/change-password` 🔒
Change the current user''s password. New password must contain at least one
uppercase, one lowercase, and one digit (min 8 chars).

**Request body**
```json
{
  "current_password": "OldPass1",
  "new_password": "NewSecure123",
  "confirm_password": "NewSecure123"
}
```

**Response `200 OK`**
```json
{ "message": "Password changed successfully" }
```

| Error | When |
|-------|------|
| `400 Bad Request` | Wrong current password, mismatch, or weak new password |

---

## Common Status Codes

| Code | Meaning |
|------|---------|
| `200 OK` | Request succeeded |
| `201 Created` | Resource created |
| `204 No Content` | Success, no response body (deletes) |
| `400 Bad Request` | Invalid input or business-rule violation |
| `401 Unauthorized` | Missing/invalid/expired token or bad credentials |
| `403 Forbidden` | Insufficient permissions or deactivated account |
| `404 Not Found` | Resource does not exist |
| `409 Conflict` | Duplicate email / uniqueness violation |
| `422 Unprocessable Entity` | Pydantic validation error |

---

Next: see the **[Database Schema](./DATABASE.md)** for the underlying data model.
