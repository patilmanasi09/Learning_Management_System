# Learning Management System (LMS) — MERN Stack

A full-featured Learning Management System built with **MongoDB, Express.js, React.js, and Node.js**. Supports three roles — **Admin**, **Instructor**, and **Student** — with course management, video/PDF lectures, enrollment & progress tracking, assignments with grading, and auto-evaluated MCQ quizzes.

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Getting Started](#getting-started)
  - [1. Clone the repo](#1-clone-the-repo)
  - [2. Backend setup](#2-backend-setup)
  - [3. Frontend setup](#3-frontend-setup)
  - [4. Create an admin user](#4-create-an-admin-user)
- [Environment Variables](#environment-variables)
- [API Reference](#api-reference)
- [Database Models](#database-models)
- [Role Capabilities](#role-capabilities)
- [Testing Checklist](#testing-checklist)
- [Deployment](#deployment)
- [Known Limitations / Roadmap](#known-limitations--roadmap)
- [License](#license)

---

## Features

- 🔐 JWT authentication with role-based access control (Admin / Instructor / Student)
- 📚 Course creation, publishing, categories, thumbnails
- 🎥 Video & PDF lecture uploads, gated behind enrollment for paid courses
- ✅ Enrollment with automatic, derived progress-percentage tracking
- 📝 Assignment submission with instructor grading & feedback
- 🧠 MCQ quizzes with server-side auto-evaluation and a countdown timer
- 📊 Role-specific analytics dashboards (Admin / Instructor / Student)
- 🛡️ Answer keys never exposed to students via the API
- ☁️ Cloudinary-backed file storage (production-safe, survives redeploys)

## Tech Stack

**Frontend:** React.js, React Router DOM, Bootstrap 5, React Bootstrap, Axios, React Hook Form, React Icons
**Backend:** Node.js, Express.js, JWT, Bcrypt.js, Multer (+ Cloudinary storage adapter)
**Database:** MongoDB with Mongoose ODM

## Project Structure

```
lms-project/
├── server/                  # Express API
│   ├── config/               # DB & Cloudinary config
│   ├── models/                # Mongoose schemas
│   ├── middleware/            # Auth, RBAC, upload, error handling
│   ├── controllers/           # Route logic
│   ├── routes/                 # Express routers
│   ├── utils/                  # Token generation, validators
│   └── server.js
│
└── client/                  # React app (Vite)
    └── src/
        ├── api/               # Axios wrappers per resource
        ├── components/        # Shared + role-specific UI
        ├── context/           # AuthContext
        ├── hooks/             # useAuth
        ├── pages/             # auth / admin / instructor / student pages
        └── routes/            # AppRoutes.jsx
```

## Prerequisites

- Node.js v18+
- MongoDB (local instance or a free MongoDB Atlas cluster)
- A Cloudinary account (free tier) for file uploads
- npm

## Getting Started

### 1. Clone the repo

```bash
git clone <your-repo-url>
cd lms-project
```

### 2. Backend setup

```bash
cd server
npm install
cp .env.example .env   # then fill in your values — see Environment Variables below
npm run dev
```

The API runs at `http://localhost:5000`. Confirm it's alive:

```bash
curl http://localhost:5000/api/health
# {"status":"ok"}
```

### 3. Frontend setup

```bash
cd client
npm install
cp .env.example .env
npm run dev
```

The app runs at `http://localhost:5173`.

### 4. Create an admin user

Public registration only allows `student` or `instructor` roles by design. To create an admin:

1. Register a normal account through the UI.
2. Promote it directly in the database:

```js
// via mongosh or MongoDB Compass
db.users.updateOne(
  { email: "your-admin@example.com" },
  { $set: { role: "admin" } }
)
```

3. Log in again with that account — you'll land on the Admin Dashboard.

## Environment Variables

### `server/.env`

| Variable | Description | Example |
|---|---|---|
| `PORT` | API port | `5000` |
| `MONGO_URI` | MongoDB connection string | `mongodb+srv://...` |
| `JWT_SECRET` | Secret for signing JWTs | long random string |
| `JWT_EXPIRE` | Token lifetime | `7d` |
| `NODE_ENV` | `development` or `production` | `development` |
| `CLIENT_URL` | Frontend origin(s), comma-separated for multiple | `http://localhost:5173` |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary dashboard value | — |
| `CLOUDINARY_API_KEY` | Cloudinary dashboard value | — |
| `CLOUDINARY_API_SECRET` | Cloudinary dashboard value | — |

### `client/.env`

| Variable | Description | Example |
|---|---|---|
| `VITE_API_URL` | Backend API base URL | `http://localhost:5000/api` |

## API Reference

All routes are prefixed with `/api`. Protected routes require a `Bearer` token or the httpOnly `token` cookie.

### Auth
| Method | Endpoint | Access |
|---|---|---|
| POST | `/auth/register` | Public |
| POST | `/auth/login` | Public |
| POST | `/auth/logout` | Private |
| GET | `/auth/profile` | Private |
| POST | `/auth/forgot-password` | Public |
| POST | `/auth/reset-password` | Public |
| GET | `/auth/users` | Admin |
| PUT | `/auth/users/:id/status` | Admin |

### Courses
| Method | Endpoint | Access |
|---|---|---|
| GET | `/courses` | Public (filtered by role) |
| GET | `/courses/:id` | Public |
| POST | `/courses` | Instructor |
| PUT | `/courses/:id` | Owner Instructor / Admin |
| DELETE | `/courses/:id` | Owner Instructor / Admin |

### Lectures
| Method | Endpoint | Access |
|---|---|---|
| POST | `/lectures` | Owner Instructor / Admin |
| GET | `/lectures/:courseId` | Public (content gated by access) |
| PUT | `/lectures/:id` | Owner Instructor / Admin |
| DELETE | `/lectures/:id` | Owner Instructor / Admin |

### Enrollments
| Method | Endpoint | Access |
|---|---|---|
| POST | `/enrollments` | Student |
| GET | `/enrollments/student` | Student |
| GET | `/enrollments/course/:courseId` | Owner Instructor / Admin |
| PUT | `/enrollments/progress` | Student |

### Assignments
| Method | Endpoint | Access |
|---|---|---|
| POST | `/assignments` | Owner Instructor / Admin |
| GET | `/assignments/:courseId` | Enrolled Student / Instructor |
| POST | `/assignments/submissions` | Student |
| GET | `/assignments/submissions/student` | Student |
| GET | `/assignments/submissions/assignment/:assignmentId` | Owner Instructor / Admin |
| PUT | `/assignments/submissions/:id/evaluate` | Owner Instructor / Admin |

### Quizzes
| Method | Endpoint | Access |
|---|---|---|
| POST | `/quizzes` | Owner Instructor / Admin |
| GET | `/quizzes/:courseId` | Public metadata (answers stripped for students) |
| GET | `/quizzes/single/:quizId` | Enrolled Student / Instructor / Admin |
| POST | `/quizzes/submit` | Student |
| GET | `/quizzes/result/:quizId` | Student |

### Dashboard
| Method | Endpoint | Access |
|---|---|---|
| GET | `/dashboard/admin` | Admin |
| GET | `/dashboard/instructor` | Instructor |
| GET | `/dashboard/student` | Student |

## Database Models

| Collection | Key Fields |
|---|---|
| **Users** | name, email, password (hashed), role, isActive |
| **Courses** | title, description, price, category, instructorId, published |
| **Lectures** | courseId, title, videoUrl, pdfUrl, order |
| **Enrollments** | studentId, courseId, completedLectures[], progress, completed |
| **Assignments** | courseId, title, dueDate, totalMarks |
| **Submissions** | assignmentId, studentId, fileUrl, marks, feedback, status |
| **Quizzes** | courseId, title, questions[] (with correctOptionIndex), totalMarks, timeLimit |
| **QuizAttempts** | quizId, studentId, answers[], score |

Unique compound indexes prevent duplicate enrollments (`studentId + courseId`) and duplicate submissions (`assignmentId + studentId`) at the database level.

## Role Capabilities

**Admin** — platform-wide stats, manage/deactivate users, view & delete any course.
**Instructor** — create/publish courses, upload lectures, create assignments & quizzes, grade submissions, view enrolled students and performance.
**Student** — browse/enroll in courses, watch lectures, track progress, submit assignments, take timed quizzes with instant auto-graded scores.

## Testing Checklist

A full manual regression checklist (auth, instructor flow, student flow, admin flow, and cross-cutting security checks like upload MIME validation and route-level 401/403 enforcement) is maintained separately — see `docs/TESTING.md` if included, or the project's Phase 10 test plan.

## Deployment

Recommended stack:
- **Database:** MongoDB Atlas
- **File storage:** Cloudinary
- **Backend:** Render (or any Node host)
- **Frontend:** Vercel

Key production notes:
- Multer is configured to upload directly to Cloudinary — do **not** switch back to local disk storage in production, since most hosts (Render included) have an ephemeral filesystem that wipes uploads on every redeploy.
- Set `sameSite: "none"` and `secure: true` on the auth cookie in production, since the frontend and backend are served from different origins.
- Update `CLIENT_URL` on the backend to your deployed frontend URL for CORS to work.

## Known Limitations / Roadmap

- No payment gateway integration yet — "paid" courses currently allow free checkout regardless of price. Stripe integration is a planned addition.
- Password reset returns the reset link directly in the API response (dev-friendly) instead of sending a real email — swap in Nodemailer/SendGrid for production use.
- No course reviews/ratings or certificate generation yet.
- Quiz timer does not persist across a page refresh mid-attempt (a refresh restarts the timer).

## License

This project is provided as-is for educational purposes. Add your preferred license here (MIT recommended for open-source use).
