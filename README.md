# OCMS Frontend (React + Axios + Vite)

This frontend integrates with your Spring Boot backend for a complete Online Course Management System.

## Features

- Plain opening page with the app name
- Register and login with client-side + backend validation
- JWT session management using localStorage and Axios interceptors
- Protected routes and role-based routing
- Public course catalog
- Student features:
  - enroll in course
  - mark lessons complete
  - submit assignments
  - view enrolled courses and dashboard metrics
- Educator features:
  - create, update, delete courses
  - create, update, delete modules
  - create, update, delete lessons
  - create, update, delete assignments
  - review student submissions
- Admin dashboard summary
- All saved data is fetched again from backend so database changes appear on the app

## Backend endpoints expected

This frontend expects the backend changes I gave earlier, especially these endpoints:

- `PUT /api/courses/{courseId}`
- `DELETE /api/courses/{courseId}`
- `PUT /api/courses/modules/{moduleId}`
- `DELETE /api/courses/modules/{moduleId}`
- `PUT /api/courses/lessons/{lessonId}`
- `DELETE /api/courses/lessons/{lessonId}`
- `PUT /api/courses/assignments/{assignmentId}`
- `DELETE /api/courses/assignments/{assignmentId}`
- global validation / error handler

## Setup

```bash
npm install
npm run dev
```

Create a `.env` file from `.env.example`:

```bash
VITE_API_BASE_URL=http://localhost:8080
```

## Recommended backend notes

To make the fullstack app work smoothly, also make sure:

1. Your Spring Boot backend is running on port `8080`
2. CORS allows `http://localhost:5173`
3. JWT security is enabled
4. Course/module/lesson/assignment entities are serialized safely (DTOs or `@JsonIgnoreProperties`) to avoid recursive JSON
5. Database is configured and running

## Important note

The current backend still does not expose a GET API to list completed lesson progress per course, only a PATCH to mark progress and dashboard counts. So this frontend updates completion immediately and reloads dashboard totals, but if you want exact completed lesson state after refresh for every lesson, add a backend GET progress endpoint too.
