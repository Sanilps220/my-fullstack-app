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

---