# TaskFlow — Full-Stack Todo Application

A full-stack Todo application built with **React**, **TypeScript**, **Tailwind CSS**, **Node.js**, **Express**, and **PostgreSQL**. Designed with clean separation of concerns, strict request validation, responsive UI, and automated API tests.

---

## Features

### Core CRUD
- **Create tasks** with title, optional description, priority (`low`, `medium`, `high`), category tag, and due date
- **Read & browse tasks** with real-time summary stats (`Total`, `Active`, `Completed`, `Overdue`) and progress bar
- **Update tasks** via an edit modal or one-click completion toggle
- **Delete tasks** individually or bulk-clear all completed tasks

### Additional Features
- **Filtering & Search:** Filter by status (`All`, `Active`, `Completed`), priority, category, and debounced keyword search (`/` shortcut focuses search)
- **Sorting:** Sort by creation date, due date (`NULLS LAST`), or semantic priority (`high > medium > low`) in ascending or descending order
- **Dark Mode:** Light/dark theme toggle persisted in `localStorage`
- **Database Integrity:** PostgreSQL schema with UUID primary keys, `CHECK` constraints, indexes, and an automatic `updated_at` trigger
- **Validation & Error Handling:** Zod schema validation with structured JSON error responses and centralized Express error middleware
- **Health Check:** `GET /api/health` verifies live PostgreSQL connectivity

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| **Frontend** | React 18, TypeScript, Vite, Tailwind CSS, Lucide Icons |
| **Backend** | Node.js, Express, TypeScript, Zod, `pg` (node-postgres) |
| **Database** | PostgreSQL 17 |
| **Testing** | Vitest, Supertest |

---

## Project Structure

```text
todo-app/
├── backend/
│   ├── src/
│   │   ├── config/          # Environment configuration
│   │   ├── controllers/     # Express route handlers
│   │   ├── db/              # Pool setup, schema.sql, migrate & seed scripts
│   │   ├── errors/          # Custom AppError class
│   │   ├── middleware/      # 404 & centralized error handler
│   │   ├── routes/          # API route definitions
│   │   ├── repositories/    # Parameterized PostgreSQL queries
│   │   ├── tests/           # Vitest + Supertest API tests
│   │   ├── types/           # TypeScript interfaces
│   │   ├── validators/      # Zod request schemas
│   │   ├── app.ts           # Express application factory
│   │   └── server.ts        # HTTP server & graceful shutdown
│   ├── .env.example
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   │   ├── api/             # Typed REST API client
│   │   ├── components/      # StatsBar, TodoForm, FilterBar, TodoItem, EditTodoModal
│   │   ├── types/           # Frontend TypeScript types
│   │   ├── utils/           # Date & overdue helpers
│   │   ├── App.tsx
│   │   ├── index.css
│   │   └── main.tsx
│   ├── .env.example
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.ts
├── docker-compose.yml
└── README.md
```

---

## Local Setup Instructions

### Prerequisites
- **Node.js** >= 20
- **npm** >= 10
- **PostgreSQL** >= 15 (or **Docker** with `docker-compose`)

### 1. Clone the repository

```bash
git clone https://github.com/srijal0/todo-app.git
cd todo-app
```

### 2. Start PostgreSQL

**Option A — Using Docker Compose (recommended):**
```bash
docker compose up -d
```
This starts PostgreSQL 17 on port `5432` with database `todo_app` and applies `backend/src/db/schema.sql` automatically.

**Option B — Using a local PostgreSQL installation:**
Create a database named `todo_app`:
```sql
CREATE DATABASE todo_app;
```

### 3. Configure & Start the Backend

```bash
cd backend
cp .env.example .env
# Edit .env if your PostgreSQL username, password, or port differs

npm install
npm run db:migrate
npm run db:seed     # Optional: adds 5 sample tasks
npm run dev
```

The API server runs on `http://localhost:5000`.

### 4. Configure & Start the Frontend

Open a new terminal from the repository root:

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

The frontend runs on `http://localhost:5173` and proxies `/api` requests to `http://localhost:5000`.

---

## Running Tests & Production Builds

### Backend Tests & Type Check
```bash
cd backend
npm test
npm run build
```

### Frontend Production Build
```bash
cd frontend
npm run build
```

---

## API Reference

Base URL: `/api`

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Check API & PostgreSQL connection status |
| `GET` | `/api/todos` | List todos with optional filters (`status`, `priority`, `category`, `search`, `sortBy`, `order`), stats, and categories |
| `GET` | `/api/todos/stats` | Get task counts (`total`, `active`, `completed`, `overdue`) |
| `GET` | `/api/todos/:id` | Get a single todo by UUID |
| `POST` | `/api/todos` | Create a new todo |
| `PATCH` | `/api/todos/:id` | Partially update a todo |
| `PUT` | `/api/todos/:id` | Update a todo |
| `PATCH` | `/api/todos/:id/toggle` | Toggle a todo's `completed` status |
| `DELETE` | `/api/todos/:id` | Delete a todo by UUID |
| `DELETE` | `/api/todos/completed` | Delete all completed todos |

### Example: Create Todo (`POST /api/todos`)

Request:
```json
{
  "title": "Submit internship task",
  "description": "Push code to GitHub and verify setup steps",
  "priority": "high",
  "category": "Internship",
  "due_date": "2026-12-09"
}
```

Response (`201 Created`):
```json
{
  "todo": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "title": "Submit internship task",
    "description": "Push code to GitHub and verify setup steps",
    "completed": false,
    "priority": "high",
    "category": "Internship",
    "due_date": "2026-12-09",
    "created_at": "2026-12-02T06:00:00.000Z",
    "updated_at": "2026-12-02T06:00:00.000Z"
  }
}
```
