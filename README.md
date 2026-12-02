# Blog Platform --- MERN Application

A full-stack blog platform built with MongoDB, Express.js, React, and
Node.js. The backend feature implementation is complete. The next
milestone is a read-only architecture review followed by comprehensive
backend testing, then frontend development and full-stack integration.

## Project Status

Area Status

---

Backend feature implementation Complete
Backend architecture review Next
Comprehensive backend testing Pending
React frontend Pending
Frontend/backend integration Pending
End-to-end testing and deployment Pending

> **Important workflow decision:** The existing backend is the baseline.
> The architecture review is initially read-only: inspect and document
> the current structure and design, but do not refactor, reorganize,
> rename, or modify working backend code. The next phase is
> comprehensive testing of the existing backend. Any proposed code
> change must be explained and approved before it is made.

## Implemented Backend Features

### Authentication and users

- User registration and login
- Password hashing
- JWT-based authentication using an HTTP cookie
- User roles: `user` and `admin`
- Get current user's profile

### Blogs

- Create a blog
- Get recent blogs published within the latest 24 hours
- Paginated blog feed (10 blogs per page)
- Get a single blog
- Update a blog with author ownership checks
- Delete a blog with author ownership checks
- Get the authenticated user's blogs with pagination

### Comments

- Add a comment to a blog
- Delete a comment with ownership checks

### Admin functionality

- Admin authorization middleware
- Get all blogs across users with pagination
- Delete any blog
- Get all users with pagination
- Delete a user and associated blog/comment content

## Tech Stack

### Backend

- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT
- Cookie-based authentication

### Frontend (planned)

- React
- Vite
- JavaScript (not TypeScript)
- Tailwind CSS

The exact frontend libraries and supporting tools should be selected
during frontend planning based on actual requirements, not added
automatically.

## Main Domain Models

### User

Current known fields: - `username` --- required string - `email` ---
required, unique, lowercase string - `password` --- required, hashed
before storage - `profileImage` --- optional string, defaults to an
empty string - `role` --- `user` or `admin`, defaults to `user` -
`createdAt` / `updatedAt` --- Mongoose timestamps

### Blog

The current blog model includes: - `title` - `content` - `image`
(optional) - `author` (reference to User) - `comments` (embedded comment
subdocuments) - timestamps

### Comment

Comments are embedded in the Blog document. Each comment includes: -
`user` --- reference to User - `text` --- required trimmed string -
timestamps

Always inspect the actual model files before relying on or changing
these fields. This README is a project overview, not a replacement for
source code.

## API Modules

The application currently organizes backend responsibilities into: -
**Auth:** registration and login - **Users:** profile and admin user
management - **Blogs:** blog CRUD, recent feed, user's own blogs, and
admin blog management - **Comments:** add and delete comments -
**Middleware:** authentication and admin authorization

Use the actual route files as the source of truth for exact endpoint
paths and HTTP methods.

## Agreed Development Workflow

### Phase 1 --- Backend Architecture Review (read-only)

Review the existing backend as it is. The purpose is to understand and
document it, not to redesign it.

Review: - Folder structure and separation of responsibilities -
Route-to-controller-to-model flow - Authentication and authorization
flow - Data models and relationships - Validation and error-handling
patterns - Pagination and query patterns - Configuration and
environment-variable usage - Existing security and deployment
considerations

**Constraints:** - Do not change backend files during this review. - Do
not refactor or reorganize working code. - Do not add new backend
features. - Record observations as `Current behavior`, `Potential risk`,
and `Recommendation`. - Separate confirmed defects from optional
improvements. - Ask before making any code change.

### Phase 2 --- Comprehensive Backend Testing

After the architecture review, test the complete backend against its
actual API contract.

Testing should cover: - Happy paths for every endpoint - Missing,
invalid, malformed, and boundary-case inputs - Authentication and
authorization - Ownership and role restrictions - Pagination and empty
results - Database side effects and related data cleanup - Error
responses and unexpected failures where practical - Regression checks to
ensure one feature does not break another

Use Postman (or the project's existing API testing setup). Keep a test
matrix with: - Feature / endpoint - Scenario - Request setup - Expected
status and response - Actual result - Pass / Fail - Notes or defect
reference

Do not mark a test as passed without executing it and checking the
actual response and relevant database state.

If a test exposes a defect: 1. Record the reproduction steps and
evidence. 2. Explain the impact and likely cause. 3. Propose the
smallest safe fix. 4. Ask for approval before modifying backend code. 5.
Re-run the failed test and relevant regression tests after an approved
fix.

### Phase 3 --- Frontend Discovery and UX Direction

Before writing components, establish a distinctive visual direction.
Avoid default, repetitive AI-generated dashboard/blog templates.

The design process should include: - Product goals and primary user
journeys - Audience assumptions and content hierarchy - A distinct
visual concept and design rationale - Typography system and readable
type scale - Color system with accessible contrast - Spacing, grid,
layout, and responsive rules - Component patterns and interaction
states - Accessibility and keyboard behavior - Mobile, tablet, and
desktop behavior - Loading, empty, error, success, and disabled states

Create a small design system before scaling the UI. The interface should
feel cohesive and intentional rather than a collection of unrelated
screens.

### Phase 4 --- React Frontend Development

Build the frontend in JavaScript using React, Vite, and Tailwind CSS
unless the project owner approves a different stack.

Expected product areas: - Authentication: registration and login - Blog
home feed and pagination - Single blog view - Comments - Create, edit,
and delete blog flows - User profile and My Blogs - Admin dashboard and
management screens

Use reusable components and clear feature boundaries. Apply React
fundamentals appropriately: props, state, effects, forms, conditional
rendering, lists/keys, and routing. Avoid unnecessary abstractions and
overengineering.

### Phase 5 --- Frontend / Backend Integration

- Connect the frontend to the deployed or configured backend API.
- Handle cookie-based authentication and credentialed requests
  correctly.
- Implement protected routes and role-aware navigation.
- Integrate pagination and all implemented backend workflows.
- Handle loading, empty, validation, network, and server-error states.
- Verify that frontend permissions never replace backend
  authorization.

### Phase 6 --- Full-Stack QA and Release

- Test complete user journeys for normal users and admins.
- Test responsive layouts and accessibility.
- Verify production environment variables, CORS, cookies, and hosting
  configuration.
- Fix approved defects and rerun regression tests.
- Complete project documentation, setup instructions, screenshots, and
  deployment details.

## Security and Quality Notes for Review

These are review topics, not instructions to change the backend
immediately: - Confirm registration cannot let a public client
self-assign the `admin` role. - Review JWT role claims and how role
changes or deleted accounts affect existing tokens. - Confirm password
hashes are excluded from all API responses. - Review cookie flags, CORS
credentials, and HTTPS production behavior. - Review rate limiting,
request body limits, and security headers. - Review validation
consistency and safe error responses. - Review the behavior of
multi-step user deletion and related-content cleanup. - Review database
indexes against actual query patterns. - Confirm secrets are not
committed and provide a safe `.env.example`.

## Local Setup

The exact scripts and environment variable names must be checked in the
current `package.json` and configuration files.

Typical setup:

1.  Clone the repository.
2.  Install dependencies with `npm install`.
3.  Create a local `.env` file using the project's actual required
    variable names.
4.  Start MongoDB or configure the correct MongoDB connection.
5.  Run the development script defined in `package.json`.

Never commit `.env` files, database credentials, JWT secrets, or real
user data.

## Contribution / Agent Guidance

Read [`AGENTS.md`](./AGENTS.md) before making project changes. It
defines the agreed workflow, constraints, frontend quality expectations,
and approval requirements.
