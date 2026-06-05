# ProjectHub — Internal Project Management SPA

A single-page application built with Vanilla JavaScript and Vite for managing internal company projects, with role-based authentication and a simulated REST API via json-server.

---

## Description

ProjectHub allows software development teams to track and manage internal projects. It implements two user roles with different permissions, session persistence, and full CRUD operations against a mock API.

---

## Technologies

| Technology | Purpose |
|---|---|
| Vanilla JavaScript (ES Modules) | Core application logic |
| Vite | Development server and bundler |
| json-server | Simulated REST API (mock backend) |
| CSS Custom Properties | Theming and dark/light mode |
| Fetch API | HTTP requests |
| localStorage | Session persistence |

---

## Installation

Make sure you have **Node.js 18+** installed.

```bash
# Clone or download the project
cd project-manager

# Install dependencies
npm install
```

---

## Running the Project

You need **two terminals** running simultaneously:

**Terminal 1 — Start json-server (mock API):**
```bash
npm run server
# Runs at: http://localhost:3001
```

**Terminal 2 — Start Vite dev server:**
```bash
npm run dev
# Runs at: http://localhost:5173
```

Or start both at once:
```bash
npm run start
```

---

## Running JSON Server

json-server reads from `db.json` in the project root and exposes these endpoints:

| Method | Endpoint | Description |
|---|---|---|
| GET | /users | List all users |
| GET | /users?email=x | Find user by email |
| GET | /projects | List all projects |
| GET | /projects?assignedTo=2 | Filter by assigned user |
| GET | /projects/:id | Get project by ID |
| POST | /projects | Create new project |
| PUT | /projects/:id | Full update |
| PATCH | /projects/:id | Partial update (status only) |
| DELETE | /projects/:id | Delete project |

---

## Test Users

| Role | Email | Password |
|---|---|---|
| Manager | manager@test.com | 123456 |
| Collaborator | user@test.com | 123456 |
| Collaborator | maria@test.com | 123456 |

---

## Project Structure

```
project-manager/
├── db.json                    # Mock database (json-server)
├── index.html                 # SPA entry point
├── vite.config.js             # Vite configuration
├── package.json
└── src/
    ├── main.js                # App entry point — initializes router
    ├── styles/
    │   └── main.css           # Global styles and CSS variables
    ├── services/
    │   ├── api.js             # All HTTP requests (Fetch API wrapper)
    │   └── auth.js            # Authentication + session management
    ├── utils/
    │   ├── router.js          # Hash-based SPA router
    │   └── helpers.js         # Toast, loader, debounce, formatDate...
    └── modules/
        ├── navbar.js          # Navigation bar component
        ├── login.js           # Login form + validation
        ├── dashboard.js       # Role-specific dashboard
        ├── projects.js        # Full CRUD projects list (Manager)
        └── projectDetail.js   # Project detail + collaborator status update
```

---

## Role Permissions

### Manager
- ✅ View all projects
- ✅ Create new projects
- ✅ Edit any project (full update via PUT)
- ✅ Delete any project
- ✅ View project details
- ✅ Access `/projects` view

### Collaborator
- ✅ View only assigned projects
- ✅ View project details (own projects only)
- ✅ Update status of own projects (PATCH)
- ❌ Cannot create projects
- ❌ Cannot delete projects
- ❌ Cannot access projects not assigned to them
- ❌ Cannot access the full `/projects` admin view

---

## Technical Decisions

### Hash-based routing
Used `window.location.hash` and the `hashchange` event for client-side navigation. This requires no server configuration (unlike History API which needs server rewrites) and works perfectly with json-server + Vite.

### Module pattern
Each view is an isolated JS module with its own `render()` function. This keeps concerns separated and makes the code easy to navigate — each file has one clear purpose.

### localStorage for session
Chosen over sessionStorage because it persists across browser restarts, which matches the requirement. The session object never stores the password.

### State management without a library
Each module maintains its own local state variables (arrays of projects, current page, etc.). For a small SPA this is cleaner than adding a state management library. The data is re-synced with the API on navigation.

### Debounce on search
The search input uses a debounce of 300ms to avoid filtering on every keystroke, improving performance with large datasets.

### Promise.all for parallel fetching
Where multiple resources are needed (projects + users), they are fetched in parallel with `Promise.all()` instead of sequentially, cutting load time roughly in half.

### CSS Custom Properties for theming
All colors, spacing, and shadows use CSS variables. Toggling dark/light mode is a single `setAttribute('data-theme', ...)` call — no JavaScript re-rendering needed.
