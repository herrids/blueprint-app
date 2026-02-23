# Project Architecture & Agent Instructions

This document serves as a guide for AI agents and developers working on this `blueprint-app`.

## Project Structure

- `app/`: Next.js App Router (pages, layouts, API routes).
  - `(auth)/`: Authentication routes (login, register).
  - `api/auth/[...nextauth]/`: NextAuth.js handler.
- `components/`: React components.
  - `ui/`: Reusable UI components (shadcn/ui).
  - `auth/`: Authentication-specific forms.
  - `providers/`: Context providers (SessionProvider).
- `lib/`: Utility functions (cn, etc.).
- `public/`: Static assets.
- `styles/`: Global styles (if any, separate from app/globals.css).

## Coding Conventions

- **Framework**: Next.js 15+ (App Router).
- **Language**: TypeScript (Strict mode enabled).
- **Styling**: Tailwind CSS with `shadcn/ui` components.
- **State Management**: React Server Components (RSC) for data fetching, Client Components for interactivity. avoid global state libraries unless necessary.
- **Authentication**: NextAuth.js (Auth.js) v5.

## Testing Strategy

- **Runner**: Vitest.
- **Library**: React Testing Library.
- **Location**: Co-located tests or `__tests__` directory. Ideally `component-name.test.tsx`.
- **Command**: `pnpm test` to run tests.

## Key Files for Agents

- `package.json`: Scripts and dependencies.
- `auth.ts`: Authentication configuration.
- `proxy.ts`: Middleware for route protection.
- `components.json`: Shadcn configuration.

## Agent Workflow

1.  **Read Context**: Always start by understanding the current file structure and dependencies.
2.  **Plan**: Break down tasks into small steps.
3.  **Implement**: Write code following existing patterns.
4.  **Verify**: Run `pnpm test` or create a new test file to verify logic changes.
5.  **Refactor**: Ensure code is clean and follows best practices.

## Adding New Features

- **UI Components**: Check `components/ui` first. If missing, use `npx shadcn@latest add <component>`.
- **Pages**: Add to `app/`. Use grouped routes `(group)` for organization.
- **API**: Add to `app/api/`.

## Common Tasks

- **Login Flow**: Managed by `auth.ts` and `app/(auth)/login/page.tsx`.
- **Database**: Currently mocked in `auth.ts`. When adding real DB, update `auth.ts` and add Prisma/Drizzle.
