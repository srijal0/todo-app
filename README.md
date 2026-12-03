# TaskFlow — Full-Stack Todo Application

TaskFlow is a full-stack Todo application built with React, TypeScript, Tailwind CSS, Node.js, Express, and PostgreSQL. It helps users organize daily tasks, manage priorities, track progress, and stay productive through a clean and responsive interface.

## Features

### Task Management
- Create tasks with a title, description, priority, category, and due date.
- View all tasks and their details.
- Edit existing tasks.
- Mark tasks as completed or active.
- Delete individual tasks.
- Clear all completed tasks.

### Dashboard
- View total, active, completed, and overdue task counts.
- Track task completion with a progress bar.
- View task categories.

### Search, Filters, and Sorting
- Filter tasks by status: All, Active, and Completed.
- Filter by priority and category.
- Search tasks using keywords with debounced search.
- Use the `/` keyboard shortcut to focus the search field.
- Sort tasks by creation date, due date, or priority.

### Additional Features
- Light and dark mode with the selected theme saved in local storage.
- Responsive layout for desktop and mobile screens.
- Form validation using Zod.
- Centralized API error handling.
- PostgreSQL database with UUID primary keys, constraints, indexes, and an automatic `updated_at` trigger.
- API health endpoint to check database connectivity.

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, TypeScript, Vite |
| Styling | Tailwind CSS |
| Icons | Lucide React |
| Backend | Node.js, Express, TypeScript |
| Validation | Zod |
| Database | PostgreSQL 17 |
| Database Driver | pg (node-postgres) |
| Testing | Vitest, Supertest |

## Project Structure

```text
todo-app/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── db/
│   │   ├── errors/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── repositories/
│   │   ├── tests/
│   │   ├── types/
│   │   ├── validators/
│   │   ├── app.ts
│   │   └── server.ts
│   ├── .env.example
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── types/
│   │   ├── utils/
│   │   ├── App.tsx
│   │   ├── index.css
│   │   └── main.tsx
│   ├── .env.example
│   └── package.json
│
├── docker-compose.yml
├── .gitignore
└── README.md
```

## Getting Started

Follow these instructions to run TaskFlow on your local machine.

### Prerequisites

Make sure you have installed:

- Node.js 20 or later
- npm 10 or later
- PostgreSQL 15 or later

Alternatively, you can use Docker to run PostgreSQL.

### 1. Clone the Repository

```bash
git clone https://github.com/srijal0/todo-app.git
cd todo-app
```

### 2. Set Up PostgreSQL

You can use either Docker or a local PostgreSQL installation.

**Option A: Using Docker**

```bash
docker compose up -d
```

This starts the PostgreSQL database using the provided Docker Compose configuration.

**Option B: Using Local PostgreSQL**

Create a database named:

```sql
CREATE DATABASE todo_app;
```

Make sure your PostgreSQL server is running.

### 3. Set Up the Backend

Open a terminal:

```bash
cd backend
```

Create your environment file from the example:

```bash
cp .env.example .env
```

Open the `.env` file and configure your database connection.

For local development, make sure the backend port is set to `5001`:

```env
PORT=5001
NODE_ENV=development
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/todo_app
CORS_ORIGIN=http://localhost:5173
```

Replace `YOUR_PASSWORD` with your PostgreSQL password.

Install dependencies:

```bash
npm install
```

Run the database migration:

```bash
npm run db:migrate
```

Optional: Add five sample tasks:

```bash
npm run db:seed
```

Start the backend development server:

```bash
npm run dev
```

The backend API will run at:

`http://localhost:5001`

You can check the API and database connection at:

`http://localhost:5001/api/health`

### 4. Set Up the Frontend

Open a second terminal from the project root:

```bash
cd frontend
```

Create the environment file:

```bash
cp .env.example .env
```

Install dependencies:

```bash
npm install
```

Start the frontend development server:

```bash
npm run dev
```

The frontend will run at:

`http://localhost:5173`

The Vite development server proxies API requests to the backend at `http://localhost:5001`.

Open the frontend URL in your browser to use TaskFlow.

## Running Tests

### Backend Tests

Open a terminal:

```bash
cd backend
npm test
```

The backend test suite uses Vitest and Supertest to test API functionality, validation, and error handling.

### Backend Build

```bash
npm run build
```

### Frontend Production Build

```bash
cd frontend
npm run build
```

## API Reference

Base URL:

`http://localhost:5001/api`

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Check API and database connection |
| GET | `/api/todos` | Get tasks with filters and sorting |
| GET | `/api/todos/stats` | Get task statistics |
| GET | `/api/todos/:id` | Get a task by ID |
| POST | `/api/todos` | Create a new task |
| PATCH | `/api/todos/:id` | Partially update a task |
| PUT | `/api/todos/:id` | Update a task |
| PATCH | `/api/todos/:id/toggle` | Toggle task completion |
| DELETE | `/api/todos/:id` | Delete a task |
| DELETE | `/api/todos/completed` | Delete all completed tasks |

## Testing Status

- Backend automated tests: 14 passed.
- Backend TypeScript build: successful.
- Frontend production build: successful.
- Task creation, editing, completion, and deletion tested.
- Database persistence after browser refresh tested.
- Responsive layout checked on mobile.

## Author

**Shreejal Shrestha**

GitHub: [@srijal0](https://github.com/srijal0)

Built as a full-stack development project to practice frontend development, REST API design, database integration, validation, and automated testing.