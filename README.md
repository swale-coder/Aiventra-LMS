# IWAY LMS
**Learn. Build. Innovate. Grow.**
Developed by **Aiventra AI**

A premium EdTech LMS MVP — Next.js + TypeScript + Tailwind frontend, Node.js/Express + Prisma backend, MySQL database, JWT auth with role-based access control (Super Admin / Trainer / Student).

## What's new in this MVP build-out
- **Trainer panel**: overview stats, My Courses, Students roster, Assignments (create/grade), Quizzes (MCQ builder + leaderboard), Live Classes (schedule), Attendance (mark per session)
- **Student panel additions**: Assignments (submit + view grades), Quizzes (take with timer, auto-graded, leaderboard), Live Classes (join links, past/upcoming), Attendance history, Certificates, Notifications
- **Course player** at `/courses/[slug]/learn` — lesson sidebar, video/PDF viewer, notes, resume-where-you-left-off, auto-advance, progress synced to the enrollment record
- **Editable certificate template + PDF generation** (Admin → Certificates): design the certificate (title, body text with `{{studentName}}`/`{{courseName}}`/`{{issueDate}}`/`{{certificateId}}` placeholders, colors, logo, signature image, signature name/title) with a live server-rendered preview, then issue certificates that render as real downloadable PDFs from that design. Already-issued certificates can be re-rendered ("Regenerate") if the template changes later.
- **Auth flows**: forgot/reset password, email verification, change password — emails log to the console automatically if `SMTP_HOST` isn't set, so these work immediately in dev
- **Notifications** (in-app bell, auto-created on new assignments/quizzes/live classes/graded work/certificates) and **global search** (courses/students/trainers) for Admin & Trainer
- **Dark mode** — toggle in the navbar and dashboard header, persisted per device

## What's included (MVP scope)
- Public site: Home, About, Courses, Internships, Corporate Training, Team, Gallery, Contact
- Auth: Register/Login (JWT), role-based routing, one-click demo login buttons on `/login`
- **Course pages now show Course Content (curriculum modules & lessons), duration, and instructor name/bio** — both on cards and the course detail page
- Student dashboard: enrollments, progress, certificates
- Admin dashboard: platform stats, full Course CRUD (create/edit/publish/delete + **curriculum/content builder**, instructor & category fields), full Internship CRUD (with mentor assignment), Gallery albums, **Testimonials management**, Corporate leads, Trainer/Student management
- Certificate issuance + public QR-verifiable certificate lookup
- 9 Indian-named student testimonials seeded out of the box, plus an admin panel to add/remove more
- Full MySQL schema (`database/schema.sql`) covering every module in the spec (live classes, recordings, assignments, quizzes, attendance, internships tasks, etc.)

## Not yet built (flagged as Phase 2 in the original spec, or noted here as follow-ups)
- Payment gateway, AI features, placement/internship portals, community forum, mobile app, WhatsApp — all explicitly out of scope per the brief
- Dark mode covers the app shell, dashboards, and core UI primitives; a few marketing pages may still need dark-mode classes added as you go
- Certificate logo/signature are set by URL (matching how other images work across this project — course thumbnails, avatars, etc.); there's no file-upload endpoint yet, so host the image somewhere and paste the link

## Fixes in this update
- **Login/CORS**: the API now accepts `localhost:3000`/`3001` automatically and falls back to a dev `JWT_SECRET` (with a console warning) if `.env` isn't fully configured, instead of failing with an opaque "Login failed" error.
- **Login error messages**: the frontend now shows *why* a login failed — e.g. "Couldn't reach the IWAY LMS server…" if the backend isn't running, instead of a generic message.
- **Admin "Manage Courses" was only ever showing published courses** (draft courses created in the admin panel were invisible) — the public course/internship list routes now correctly read the admin's token via a new `optionalAuth` middleware.

## Folder structure
```
iway-lms/
├── backend/          Express + TypeScript API
│   ├── prisma/        schema.prisma + seed.ts
│   └── src/
│       ├── routes/        Express routers
│       ├── controllers/   Route handlers
│       ├── middleware/    JWT auth + RBAC
│       ├── utils/         Mailer + notification helpers
│       └── config/        Prisma client
├── frontend/         Next.js (App Router) + Tailwind
│   ├── app/            Pages (public site, auth, dashboards, course player)
│   ├── components/     Navbar, Footer, UI primitives, cards, dark mode toggle
│   └── lib/             API client, sample/fallback data
└── database/
    └── schema.sql      Raw MySQL DDL (alternative to Prisma migrate)
```

## Setup

### 1. Database
Create a MySQL database and import the schema:
```bash
mysql -u root -p -e "CREATE DATABASE iway_lms"
```
Then either let Prisma create the tables (recommended) or import `database/schema.sql` directly.

### 2. Backend
```bash
cd backend
cp .env.example .env       # set DATABASE_URL, JWT_SECRET
npm install
npx prisma generate
npx prisma migrate dev --name init   # creates tables from schema.prisma
npm run prisma:seed                  # demo admin/trainer/student + sample course
npm run dev                          # http://localhost:5000
```
**Demo login (after seeding):** `admin@iway.in` / `Password@123`

### 3. Frontend
```bash
cd frontend
cp .env.example .env.local   # set NEXT_PUBLIC_API_URL
npm install
npm run dev                  # http://localhost:3000
```

The frontend works even before the backend is running — public pages fall back to bundled demo content (`frontend/lib/sampleData.ts`) so the UI is always previewable.

## Roles
- **SUPER_ADMIN** — full platform control (seeded: `admin@iway.in`)
- **TRAINER** — created by admin from the Trainers & Students panel (seeded: `trainer@iway.in`, `karan.mehta@iway.in`, `priya.nair@iway.in`)
- **STUDENT** — self-registers via `/register` (seeded: `student@iway.in`), password for all seeded accounts: `Password@123`

## Troubleshooting login
If login still fails after pulling this update:
1. Confirm the backend is running and printing `IWAY LMS API (by Aiventra AI) running on port 5000` — if not, check `backend/.env` has a valid `DATABASE_URL`.
2. Confirm you ran `npx prisma migrate dev` **and** `npm run prisma:seed` — without seeding, there are no accounts to log in with.
3. Confirm `frontend/.env.local` has `NEXT_PUBLIC_API_URL=http://localhost:5000/api` (matching the port your backend actually runs on).
4. Open the browser console — the login error message now states the exact reason (server unreachable vs. wrong credentials vs. server error).

## Next steps to extend toward full production scope
- Wire trainer dashboard to Assignment/Quiz/LiveClass/Recording endpoints (schema + routes pattern already in place — mirror `course.controller.ts`)
- Add Zoom/Google Meet OAuth for one-click live class creation
- Add file upload (S3/local) for thumbnails, syllabi, assignment submissions instead of URL fields
- Generate certificate PDFs server-side (e.g. `pdf-lib`) using the existing QR code + certificateId
- Add quiz-taking UI and auto-grading using the `QuizQuestion`/`QuizAttempt` models already in the schema

---
**Developed by Aiventra AI**
