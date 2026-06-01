# TaskFlow — Task Manager Application

A full-stack Kanban-style task manager built with React, TypeScript, Node.js, and MongoDB. Users can register, log in, and manage tasks across three stages — **Todo**, **In Progress**, and **Done** — with drag-and-drop support.

**Live Demo**: [Frontend (Vercel)](#deployment) · [Backend API (Render)](#deployment)

---

## Features

- **Authentication** — Register, login, logout with JWT-based session persistence
- **Kanban Board** — Drag-and-drop tasks between Todo → In Progress → Done columns
- **Task CRUD** — Create, edit, and delete tasks with form validation
- **Priority Levels** — Low, Medium, High with color-coded badges
- **Task Statistics** — Dashboard showing total, pending, in-progress, and completed counts
- **Search & Filter** — Real-time search across tasks + filter by status
- **Responsive Design** — Mobile-first layout that works on all screen sizes
- **Loading States** — Full-page spinner and skeleton indicators
- **Empty States** — Helpful prompts when no tasks exist
- **Error Handling** — Toast notifications for success/error feedback
- **Delete Confirmation** — Two-step delete to prevent accidental removal

---

## Architecture

```
┌─────────────────────────────────────────────────────┐
│                    Frontend (React)                  │
│  ┌───────────┐  ┌──────────┐  ┌──────────────────┐  │
│  │ Auth Pages │  │Dashboard │  │  Task Board (DnD) │  │
│  └─────┬─────┘  └────┬─────┘  └────────┬─────────┘  │
│        └──────────────┼────────────────┘             │
│                  Axios + TanStack Query              │
└──────────────────────┬──────────────────────────────┘
                       │ REST API (JWT)
┌──────────────────────┴──────────────────────────────┐
│                   Backend (Express)                  │
│  ┌──────────┐  ┌────────────┐  ┌────────────────┐   │
│  │Auth Routes│  │Task Routes │  │ Error Middleware│   │
│  └─────┬────┘  └──────┬─────┘  └────────────────┘   │
│        └───────────────┤                             │
│                   Mongoose ODM                       │
└──────────────────────┬──────────────────────────────┘
                       │
              ┌────────┴────────┐
              │  MongoDB Atlas  │
              └─────────────────┘
```

The project uses a **feature-based architecture** on the frontend and a **layered architecture** on the backend.

---

## Tech Stack

### Frontend
| Technology | Purpose |
|---|---|
| React 19 | UI framework |
| TypeScript | Type safety |
| Vite | Build tool & dev server |
| Tailwind CSS v4 | Utility-first styling |
| React Router v7 | Client-side routing |
| TanStack Query v5 | Server state management & caching |
| React Hook Form | Performant form handling |
| Zod | Runtime schema validation |
| @dnd-kit | Drag-and-drop for Kanban board |
| Axios | HTTP client with interceptors |
| Lucide React | Icon library |
| react-hot-toast | Toast notifications |

### Backend
| Technology | Purpose |
|---|---|
| Node.js | Runtime |
| Express.js | Web framework |
| MongoDB Atlas | Cloud database |
| Mongoose | ODM for MongoDB |
| JWT (jsonwebtoken) | Authentication tokens |
| bcryptjs | Password hashing |
| express-validator | Request validation |

---

## Folder Structure

```
task-manager/
├── client/                          # React frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── layout/              # AppLayout (nav, stats, search)
│   │   │   └── ui/                  # Button, Input, Modal, Badge, etc.
│   │   ├── features/
│   │   │   ├── auth/                # LoginPage, RegisterPage
│   │   │   └── tasks/               # TaskBoard, TaskCard, TaskForm
│   │   ├── hooks/                   # useAuth, useTasks, useToast
│   │   ├── lib/                     # Axios instance, QueryClient
│   │   ├── pages/                   # Dashboard
│   │   ├── routes/                  # ProtectedRoute
│   │   └── types/                   # TypeScript interfaces
│   ├── .env.example
│   ├── package.json
│   └── vite.config.ts
│
├── server/                          # Express backend
│   ├── config/                      # Database connection
│   ├── controllers/                 # authController, taskController
│   ├── middleware/                  # auth, errorHandler, validate
│   ├── models/                      # User, Task (Mongoose schemas)
│   ├── routes/                      # authRoutes, taskRoutes
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
├── .gitignore
└── README.md
```

---

## Local Setup

### Prerequisites
- Node.js v18+
- npm v9+
- MongoDB Atlas account (or local MongoDB)

### 1. Clone the repository

```bash
git clone https://github.com/your-username/taskflow.git
cd taskflow
```

### 2. Backend setup

```bash
cd server
cp .env.example .env
# Edit .env with your MongoDB URI and JWT secret
npm install
npm run dev
```

The server starts on `http://localhost:5000`.

### 3. Frontend setup

```bash
cd client
cp .env.example .env
# Edit .env if backend URL differs
npm install
npm run dev
```

The client starts on `http://localhost:5173`.

---

## Environment Variables

### Backend (`server/.env`)

| Variable | Description | Example |
|---|---|---|
| `PORT` | Server port | `5000` |
| `MONGO_URI` | MongoDB connection string | `mongodb+srv://...` |
| `JWT_SECRET` | Secret for signing JWTs | `your_secret_key` |
| `NODE_ENV` | Environment | `development` |
| `CLIENT_URL` | Frontend URL (for CORS) | `http://localhost:5173` |

### Frontend (`client/.env`)

| Variable | Description | Example |
|---|---|---|
| `VITE_API_URL` | Backend API base URL | `http://localhost:5000/api` |

---

## API Documentation

### Authentication

| Method | Endpoint | Body | Response |
|---|---|---|---|
| POST | `/api/auth/register` | `{ name, email, password }` | `{ token, user }` |
| POST | `/api/auth/login` | `{ email, password }` | `{ token, user }` |
| GET | `/api/auth/me` | — | `{ id, name, email }` |

### Tasks (all require `Authorization: Bearer <token>`)

| Method | Endpoint | Body | Response |
|---|---|---|---|
| GET | `/api/tasks` | — | `Task[]` |
| POST | `/api/tasks` | `{ title, description?, priority?, status? }` | `Task` |
| PUT | `/api/tasks/:id` | Partial `{ title?, description?, priority?, status? }` | `Task` |
| DELETE | `/api/tasks/:id` | — | `{ message }` |

### Task Shape
```json
{
  "_id": "string",
  "title": "string",
  "description": "string",
  "priority": "low | medium | high",
  "status": "todo | in-progress | done",
  "user": "ObjectId",
  "createdAt": "ISO date",
  "updatedAt": "ISO date"
}
```

### Validation Rules
- **Name**: 2–50 characters
- **Email**: Valid email format
- **Password**: Minimum 6 characters
- **Title**: Required, max 100 characters
- **Description**: Optional, max 500 characters
- **Priority**: `low`, `medium`, or `high`
- **Status**: `todo`, `in-progress`, or `done`

---

## MongoDB Atlas Setup

1. Go to [MongoDB Atlas](https://cloud.mongodb.com/) and create a free cluster
2. Create a database user with read/write access
3. Under **Network Access**, add `0.0.0.0/0` (allow from anywhere) for deployment
4. Click **Connect** → **Connect your application** → Copy the connection string
5. Replace `<password>` and add your database name (e.g., `task`)
6. Set this as `MONGO_URI` in your `.env`

---

## Deployment

### Backend → Render

1. Create a new **Web Service** on [Render](https://render.com/)
2. Connect your GitHub repository
3. Set the **Root Directory** to `server`
4. **Build Command**: `npm install`
5. **Start Command**: `node server.js`
6. Add environment variables:
   - `MONGO_URI` — your Atlas connection string
   - `JWT_SECRET` — a secure random string
   - `NODE_ENV` — `production`
   - `CLIENT_URL` — your Vercel frontend URL
7. Deploy

### Frontend → Vercel

1. Import your GitHub repository on [Vercel](https://vercel.com/)
2. Set the **Root Directory** to `client`
3. **Build Command**: `npm run build` (auto-detected)
4. **Output Directory**: `dist`
5. Add environment variable:
   - `VITE_API_URL` — your Render backend URL + `/api` (e.g., `https://your-api.onrender.com/api`)
6. Deploy
7. After deploy, update `CLIENT_URL` on Render to your Vercel URL

---

## Assumptions

1. **Single user context** — Each user sees only their own tasks. No shared boards or team features.
2. **No task due dates** — The PDF didn't mention due dates, so I focused on the required fields (title, description, priority, status).
3. **Simple JWT** — A single access token stored in localStorage with 7-day expiry. No refresh tokens since this is a simple app.
4. **No email verification** — Registration is immediate. In production, you'd add email confirmation.
5. **Client-side search** — Search and filtering happen on the frontend since the task count per user will be small.

## Tradeoffs

| Decision | Tradeoff |
|---|---|
| **localStorage for JWT** | Simpler than httpOnly cookies but vulnerable to XSS. Acceptable for an assignment — production apps should use httpOnly cookies. |
| **No pagination** | All tasks loaded at once. Fine for personal task management (~100 tasks) but wouldn't scale for thousands. |
| **TanStack Query caching** | Trades slightly stale data for fewer API calls and better UX. 30-second stale time is a reasonable middle ground. |
| **@dnd-kit over react-beautiful-dnd** | @dnd-kit is actively maintained and lightweight. react-beautiful-dnd is deprecated. |
| **Tailwind v4** | Newer CSS-first approach with `@theme` blocks. Fewer config files but less community examples vs v3. |

## Technical Decisions

- **Feature-based frontend architecture** — Groups related components, hooks, and types by feature (auth, tasks) rather than type (all components together). Scales better as the app grows.
- **Express-validator over Joi** — Lighter weight and integrates directly as middleware. Sufficient for this scope.
- **Compound index `{user, status}`** — Optimizes the most common query pattern (fetching a user's tasks by status).
- **IDOR protection** — Every task query filters by both `_id` and `user` to prevent unauthorized access to other users' tasks.
- **Zod schemas on both sides** — Frontend validation with Zod + backend validation with express-validator provides defense in depth.

---

## Future Improvements

- [ ] Task due dates with calendar picker
- [ ] Drag-and-drop reordering within columns
- [ ] Dark/light theme toggle
- [ ] Subtasks and checklists
- [ ] Real-time updates with WebSockets
- [ ] httpOnly cookie auth for better security
- [ ] Task labels/tags
- [ ] Pagination for large task lists
- [ ] Unit and integration tests (Vitest + React Testing Library)
- [ ] CI/CD pipeline with GitHub Actions

---

## Recommended Commit History

```
feat: initialize project structure with client and server
feat: add MongoDB connection and User/Task models
feat: implement auth controller with JWT registration and login
feat: add task CRUD controller with user-scoped queries
feat: set up Express routes, middleware, and error handling
feat: scaffold React app with Vite, TypeScript, and Tailwind
feat: add auth context, protected routes, and login/register pages
feat: implement Kanban board with drag-and-drop task movement
feat: add task form modal with create/edit and Zod validation
feat: build dashboard with stats, search, and filter controls
feat: add empty states, loading spinners, and toast notifications
feat: polish UI with glassmorphism, animations, and responsive design
docs: add comprehensive README with setup and deployment guides
chore: add environment variable examples and gitignore
```

---

Built with care for the INDPRO internship assignment.
