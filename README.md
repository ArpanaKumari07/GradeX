# AcademIQ — Student-Teacher Academic Interaction Portal

A production-grade React application for academic communication between students and teachers.

---

## Tech Stack

- **React 18** (Vite) — Functional components, hooks, Context API
- **Tailwind CSS** — Responsive, dark/light mode UI
- **React Router v6** — Protected routes, nested routes
- **Firebase** — Authentication + Firestore database

---

## Features

| Feature | Teacher | Student |
|---|---|---|
| Dashboard with stats | Overview of all students, doubts, marks | Personal performance summary |
| Doubts | View all, reply, delete | Submit, edit, delete, view replies |
| Notices | Create, edit, delete | Browse with category filters |
| Marks | Add, edit, delete per student | View subject-wise breakdown |
| Performance insight | Per-student avg & status | Personal avg, Performing Well / Needs Improvement |
| Dark/Light mode | Toggle via Context API | Toggle via Context API |

---

## React Concepts Used

**Core:** Functional components, Props, useState, useEffect, Conditional rendering, Lists & keys  
**Intermediate:** Lifting state up, Controlled components, React Router, Context API  
**Advanced:** useMemo, useCallback, useRef, React.lazy, Suspense  

---

## RUN STEPS

### Step 1 — Firebase Setup

1. Go to [https://console.firebase.google.com](https://console.firebase.google.com)
2. Create a new project (e.g. `academiq-portal`)
3. Enable **Authentication** → Sign-in method → **Email/Password**
4. Enable **Firestore Database** → Start in **test mode**
5. Go to Project Settings → Your apps → Add Web App
6. Copy the Firebase config values

### Step 2 — Configure Environment

```bash
cp .env.example .env
```

Open `.env` and fill in your Firebase values:

```
VITE_FIREBASE_API_KEY=AIza...
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=1234567890
VITE_FIREBASE_APP_ID=1:1234...
```

### Step 3 — Install Dependencies

```bash
npm install
```

### Step 4 — Run the App

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

### Step 5 — Create Accounts

1. Go to `/signup`
2. Create a **Teacher** account
3. Create a **Student** account
4. Log in as each role to explore the portal

---

## Firestore Collections

| Collection | Description |
|---|---|
| `users` | uid, name, email, role, createdAt |
| `doubts` | studentId, studentName, subject, question, reply, status |
| `notices` | teacherId, teacherName, title, content, category |
| `marks` | studentId, studentName, subject, marks, maxMarks, teacherId |

---

## Project Structure

```
src/
  components/
    common/         # Shared UI: Sidebar, Layout, Modal, Spinner, Alert, etc.
    teacher/        # (extensible teacher-specific components)
    student/        # (extensible student-specific components)
  context/
    AuthContext.jsx # Firebase auth + user profile state
    ThemeContext.jsx# Dark/light mode toggle
  hooks/
    useAsync.js     # Generic async executor
    useDoubts.js    # Doubts data fetching
    useNotices.js   # Notices data fetching
    useMarks.js     # Marks data fetching
  pages/
    LoginPage.jsx
    SignupPage.jsx
    TeacherDashboard.jsx
    StudentDashboard.jsx
    TeacherDoubtsPage.jsx
    StudentDoubtsPage.jsx
    TeacherNoticesPage.jsx
    StudentNoticesPage.jsx
    TeacherMarksPage.jsx
    StudentMarksPage.jsx
  services/
    firebase.js     # Firebase app init
    authService.js  # Register, login, logout, profile
    doubtService.js # CRUD for doubts
    noticeService.js# CRUD for notices
    marksService.js # CRUD for marks
    userService.js  # Fetch students/teachers
  utils/
    helpers.js      # Formatters, constants, performance logic
  App.jsx           # Routes with lazy loading + Suspense
  main.jsx          # React root
  index.css         # Tailwind + CSS variables
```

---

## Build for Production

```bash
npm run build
npm run preview
```
