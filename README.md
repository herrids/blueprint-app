# Agent App Blueprint

This blueprint is designed specifically as a starting point for **Agent-Based App Development**. It provides a robust, pre-configured Next.js foundation so your AI agents can hit the ground running without worrying about boilerplate setup.

## Why use this Blueprint?

When pairing with an AI Developer Agent, setting up core infrastructure can be tedious and prone to configuration errors. This blueprint solves that by providing:

- **Pre-configured Authentication**: NextAuth.js and shadcn/ui login/registration flows are already wired up, including Prisma database integration.
- **Dynamic Theming & Typography**: A central `config/site.ts` allows agents to instantly change the entire look and feel of the app using string-based Google Fonts and color hex codes, completely avoiding CSS/SASS complexity.
- **UI Component Library**: Integration with `shadcn/ui` gives your agent access to a vast library of accessible, customizable components out of the box.
- **Modern Stack**: Built on Next.js 16 (App Router), React, Tailwind CSS, and TypeScript.

## For the Agent

To customize the app's appearance, refer to `config/site.ts`. You can change the primary colors, background, foreground, border radius, and typography (via string names like "Inter", "Roboto", "Fira Code", etc.) directly in that file. `app/layout.tsx` is already configured to read and apply these settings dynamically.

## Getting Started

First, install dependencies:

```bash
npm install
```

Ensure you have your environment variables set up, particularly your `AUTH_SECRET` and database URLs:

```env
AUTH_SECRET="your-secret-key"
DATABASE_URL="postgresql://user:password@localhost:5432/mydb"
```

Run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result. The application comes with protected routes and server-side session management built-in.
