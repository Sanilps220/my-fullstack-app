# TaskFlow — Full-Stack TypeScript MERN Application

> A role-based task and user management platform built with **MongoDB, Express, React, and Node.js**, engineered with **end-to-end TypeScript** and a shared type architecture to eliminate API contract drift.

## Key Engineering Highlights

- **End-to-End Type Safety (`shared/types.ts`):** Decoupled core domain interfaces (`IUser`, `ITask`, `UserRole`, DTOs) into a shared module consumed by both the Express backend and React frontend, preventing runtime payload mismatches.
- **Stateless JWT Authentication & RBAC:** Implemented secure password hashing (`bcryptjs`), HTTP Bearer token interceptors on the client, and custom Express middleware (`protect` and `authorizeRoles`) to enforce granular permissions between `user` and `admin` roles.
- **Modular Domain Architecture:** Structured the backend by feature modules (`auth`, `users`, `tasks`) with clear separation of concerns across models, controllers, routes, and middleware.
- **Scoped Data Access:** Admins have global visibility across all users and tasks, while standard users are restricted at the database query level to tasks they created or were assigned.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React, TypeScript, Vite, React Router, Axios (with Auth Interceptors), Context API |
| **Backend** | Node.js, Express, TypeScript (`tsx`), JWT (`jsonwebtoken`), `bcryptjs` |
| **Database** | MongoDB, Mongoose ODM |
| **Tooling** | Concurrently, Git |

## Assignment Alignment

| Requirement | Current implementation |
| :--- | :--- |
| React authentication and protected routes | Context-based access-token login, protected routes, and bearer-token API requests |
| Task management dashboard | Responsive task board with `To do`, `In progress`, and `Done` columns; cards can be dragged between statuses |
| Task APIs | Authenticated task create, list, update, and delete routes with owner/assignee scoping |
| Filtering and sorting | Task status/search filters and ordering are supported; pagination is not implemented yet |
| Role-based access | `admin`, `manager`, and `user` roles are represented; role assignment and permissions still need review before production |
| Schema and relationships | Users and tasks use Mongoose schemas; tasks reference creator/assignee users |
| Backend architecture | Feature-based routes, middleware, models, and task service; dedicated controllers/repositories are not present |
| Validation and errors | Basic route/model validation exists; a shared request-validation library and centralized error middleware are still needed |
| Logging and performance | Basic console logging and ownership filtering; structured logging, pagination, and broader indexing are still needed |
| Automated tests | No unit or integration test suite is configured yet |
| Projects | Project CRUD and project/task relationships are not implemented |
| Refresh tokens | Only access-token authentication is implemented; refresh-token rotation is not implemented |

This is a working assignment prototype, not yet a production-hardened system. In particular, review public registration's role handling, add request validation and centralized error handling, and restrict CORS before exposing the API publicly.

## Deployment Plan

### Prerequisites

- Docker Engine with Docker Compose v2 (Docker Desktop on Windows/macOS, or Docker Engine on Linux).
- A MongoDB Atlas cluster or another MongoDB deployment reachable by the API container.
- A MongoDB database user and the API host's network access allowed in Atlas.
- Node.js 22+ and npm only if running the project outside Docker.

### Run the containerized app locally

1. Copy `.env.example` to `.env` (`Copy-Item .env.example .env` in PowerShell) and set `MONGO_URI` and a strong, unique `JWT_SECRET`. URL-encode special characters in the MongoDB password.
2. Build and start both containers:

   ```sh
   docker compose up --build
   ```

3. Open `http://localhost:8080`. The web container serves the React app and proxies `/api` requests to the API container. The API is also available at `http://localhost:5000`; its health endpoint is `/health`.
4. Stop the containers with `docker compose down`.

For local development without Docker, copy `.env.example` to `server/.env` (`Copy-Item .env.example server/.env` in PowerShell), set the values, and run `npm run dev` from the repository root. If the machine's Node DNS resolver cannot resolve MongoDB Atlas SRV records, `MONGO_DNS_SERVERS` can optionally be set to comma-separated resolver addresses; leave it unset in Docker unless the deployment network specifically requires it.

### Deployment options

1. **Docker Compose on a small VPS (recommended for this assignment):** Uses the included API and web images, keeps the browser-facing web server and API in separate containers, and uses Atlas as a managed database. It is straightforward to reproduce and demonstrates container deployment. Put a TLS reverse proxy such as Caddy or Traefik in front of the web service for a public deployment. A single VPS is not highly available and does not provide automatic horizontal scaling.
2. **Managed frontend and API services:** Deploy the static client to a static hosting provider and the API to a Node/Docker-compatible platform, with MongoDB Atlas for data. Set the client build-time `VITE_API_URL` to the public API URL and restrict API CORS to the frontend origin. This avoids managing a server but requires configuring two services and their environment variables.
3. **Container orchestration (ECS/Kubernetes):** Appropriate when independent scaling, rolling deployments, or high availability are required. It adds operational complexity and is unnecessary for this assignment's current size.

For this project, Compose on a small VPS is the most suitable demonstration: it is reproducible and low-complexity while keeping the API and frontend isolated. Use a managed frontend/API deployment if you do not want to administer a server. Neither option replaces the remaining security and feature work listed above.

---