# SecureNotes — Secure Multi-User Notes Management System

**SecureNotes** is a full-stack **MERN** web application built by combining **MERN Stack Internship Task 4 (JWT Authentication)** and **Task 5 (Multi-User Notes Management with RBAC, Validation, Search, Tag Filtering, and Pagination)**.

Users can register, log in securely with JWT authentication, and manage their private notes with strict server-side ownership isolation. Administrators have access to a dedicated Admin Dashboard with platform statistics and cross-user note moderation capabilities.

---

## Features

### Authentication & Security (Task 4)
- **User Registration (`POST /api/auth/register`)**: Full name, email, password, confirm password, show/hide toggles, live password strength meter, and duplicate email detection (`409 Conflict`).
- **Secure Login (`POST /api/auth/login`)**: Bcrypt password verification, signed JWT token generation with configurable expiration, and automatic redirect to the dashboard.
- **Session Persistence & Protection (`GET /api/auth/me`)**: Axios request interceptor attaches `Authorization: Bearer <token>`, response interceptor handles `401` expired/invalid tokens, and logout clears local session state.
- **Security Hardening**: Password hashing with `bcryptjs` (12 salt rounds), `helmet` HTTP security headers, strict CORS configuration, `express-rate-limit` on auth endpoints, centralized error handling without stack leaks in production.

### Multi-User Notes & RBAC (Task 5)
- **Complete Note CRUD**: Create, view details, edit, and delete notes with title (`3–120` chars), content, and multi-tag chips (up to 10 tags per note).
- **Strict Ownership Enforcement**: Every `GET /api/notes/:id`, `PUT /api/notes/:id`, and `DELETE /api/notes/:id` validates ownership on the backend against `req.user._id`. Attempting to open or mutate another user's note via URL or API returns `403 Forbidden`.
- **Search, Tag Filtering, Sorting & Pagination**: MongoDB-backed querying supporting `search`, `tag`, `sort` (`newest`, `oldest`, `updated`), `page`, and `limit` with structured pagination metadata.
- **User Profile (`GET / PUT /api/users/profile`)**: View note statistics, update name/email, and optionally change password after verifying the current password.
- **Admin Dashboard (`/admin`)**: Protected by both `protect` and `authorizeRoles("admin")` middleware — displays total users, total notes, 7-day activity, top tags, recent users, and an all-notes moderation table.
- **Polished SaaS UI/UX**: Responsive desktop sidebar + mobile drawer, dark/light theme toggle, grid/list view toggle, skeleton loaders, styled empty states, toast notifications, and delete confirmation dialogs.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18, Vite, React Router DOM v7, Axios, Lucide React, Modular CSS3 |
| **Backend** | Node.js, Express.js, Mongoose, JSON Web Token (`jsonwebtoken`), `bcryptjs`, `express-validator`, `helmet`, `cors`, `express-rate-limit`, `dotenv` |
| **Database** | MongoDB / MongoDB Atlas |

---

## Project Structure

```text
SecureNotes/
├── client/
│   ├── src/
│   │   ├── components/       # ConfirmDialog, EmptyState, NoteCard, NoteSkeleton, Pagination, PasswordStrength, ProtectedRoute, TagBadge, ToastContainer
│   │   ├── context/          # AuthContext, ThemeContext, ToastContext
│   │   ├── hooks/            # useAuth, useDebounce, useTheme, useToast
│   │   ├── layouts/          # AppLayout (sidebar, topbar, profile menu)
│   │   ├── pages/            # Landing, Register, Login, Dashboard, NoteEditor, NoteDetails, Profile, AdminDashboard, NotFound
│   │   ├── services/         # api, authService, noteService, userService, adminService
│   │   ├── styles/           # global, layout, landing, auth, dashboard, components
│   │   ├── utils/            # formatDate, validators
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
│
├── server/
│   ├── config/               # db.js (MongoDB connection)
│   ├── controllers/          # authController, noteController, userController, adminController
│   ├── middleware/           # authMiddleware, roleMiddleware, validateMiddleware, rateLimitMiddleware, errorMiddleware
│   ├── models/               # User.js, Note.js
│   ├── routes/               # authRoutes, noteRoutes, userRoutes, adminRoutes
│   ├── scripts/              # createAdmin.js, verifyE2E.js
│   ├── utils/                # AppError, asyncHandler, generateToken
│   ├── validators/           # authValidator, noteValidator, userValidator
│   ├── .env.example
│   ├── app.js
│   ├── server.js
│   └── package.json
│
├── .gitignore
├── package.json
└── README.md
```

---

## Installation Instructions

### Prerequisites
- **Node.js** v18+ and **npm**
- A **MongoDB Atlas** cluster (free M0 tier) or a local **MongoDB** server (`mongod`)

### 1. Install Dependencies
From the `SecureNotes` root directory:

```bash
cd SecureNotes
npm run install-all
```

Or install separately:

```bash
cd SecureNotes/server && npm install
cd ../client && npm install
```

---

## Environment Setup

### Backend (`SecureNotes/server/.env`)
Copy `server/.env.example` to `server/.env` and fill in your real values:

```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@<cluster-url>/securenotes?retryWrites=true&w=majority
JWT_SECRET=replace_with_a_long_random_64_character_secret_string
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

> **Security Tip:** Generate a strong `JWT_SECRET` using Node:
> ```bash
> node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
> ```
> Never commit `.env` files to version control.

### Frontend (`SecureNotes/client/.env` — optional)
Defaults to `http://localhost:5000/api`. Override if needed:

```env
VITE_API_URL=http://localhost:5000/api
```

---

## Running the Application

### 1. Start the Backend Server (Port `5000`)
```bash
cd SecureNotes/server
npm run dev
```
*(Or `npm start` for production mode.)*

### 2. Start the Frontend Dev Server (Port `5173`)
In a second terminal:
```bash
cd SecureNotes/client
npm run dev
```

Open **http://localhost:5173** in your browser.

### Creating or Promoting an Admin Account
Public registration always creates standard `"user"` accounts to prevent privilege escalation. To create or promote an admin user in your MongoDB database, run:

```bash
cd SecureNotes/server
node scripts/createAdmin.js admin@example.com AdminPass123 "Admin User"
```

---

## API Endpoints

**Base URL:** `http://localhost:5000/api`

### Health
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | API and MongoDB connection status |

### Authentication
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public (Rate Limited) | Register a new user, hash password, return JWT |
| `POST` | `/api/auth/login` | Public (Rate Limited) | Authenticate credentials and return JWT |
| `GET` | `/api/auth/me` | Private | Get currently authenticated user info |

### Notes (Per-User Isolated)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/notes` | Private | Create a new note (`title`, `content`, `tags`) |
| `GET` | `/api/notes` | Private | List current user's notes (`?search=&tag=&sort=newest&page=1&limit=9`) |
| `GET` | `/api/notes/:id` | Private (Owner / Admin) | Get a single note by ID |
| `PUT` | `/api/notes/:id` | Private (Owner only) | Update an existing note |
| `DELETE` | `/api/notes/:id` | Private (Owner / Admin) | Permanently delete a note |

### User Profile
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/users/profile` | Private | Get user profile and personal note/tag statistics |
| `PUT` | `/api/users/profile` | Private | Update name, email, or password |

### Admin (RBAC Protected)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/admin/stats` | Admin only | Platform statistics (users, notes, 7-day notes, top tags, recent users) |
| `GET` | `/api/admin/notes` | Admin only | Paginated & searchable list of all notes across all users |
| `DELETE` | `/api/admin/notes/:id` | Admin only | Moderate and permanently delete any user's note |

---

## How JWT Authentication & Authorization Work

1. When a user registers or logs in, the backend verifies credentials with `bcryptjs` and signs a JWT containing `{ id, role }` using `process.env.JWT_SECRET` and `process.env.JWT_EXPIRES_IN`.
2. The React frontend stores the token in `localStorage` and automatically sends `Authorization: Bearer <token>` on every API call through the Axios interceptor in `client/src/services/api.js`.
3. `server/middleware/authMiddleware.js` (`protect`) verifies the JWT signature and expiration, loads the user from MongoDB (excluding `password`), and attaches `req.user`.
4. `server/middleware/roleMiddleware.js` (`authorizeRoles("admin")`) enforces admin-only routes on the backend.
5. `server/controllers/noteController.js` explicitly verifies `note.owner.toString() === req.user._id.toString()` on every single-note operation so users can never view, edit, or delete another user's private notes.

---

## Automated End-to-End Verification

Run the automated backend verification script (which tests MongoDB connectivity, registration, bcrypt hashing, duplicate email checks, login, JWT rejection, CRUD, search, tag filtering, pagination, multi-user isolation, and admin moderation):

```bash
cd SecureNotes/server
npm run verify
```

---

## Screenshots

*(Add screenshots of your running application here before submission:)*
- Landing Page (Dark & Light Mode)
- Registration & Password Strength Meter
- Notes Dashboard with Search, Tag Filters & Grid/List View
- Note Editor & Note Details View
- Account Profile Page
- Admin Moderation Dashboard

---

## Future Improvements

- Rich-text / Markdown live split preview editor
- Note pinning, archiving, and soft-delete trash bin
- Refresh token rotation with HttpOnly cookies
- Export notes to Markdown or PDF
- Email verification and password reset flows
