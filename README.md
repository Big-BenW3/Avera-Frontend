# Avera Frontend

The web app for **Avera**, a collaboration platform that turns an idea into a shared space. Post an idea, find people who want to build it, then plan and work together in a space with roles, invites, roadmaps and tasks.

This repository is the Next.js frontend. The API it talks to lives in [Avera-backend](https://github.com/Big-BenW3/Avera-backend).

**Live:** [avera-frontend.vercel.app](https://avera-frontend.vercel.app)

## What is in it

**Public pages**
- Landing page with the problem, how it works, features and a call to action
- Sign in, sign up, forgot password
- A three-step onboarding flow

**App pages**
- **Discover:** trending ideas and active spaces
- **Ideas:** a board with search, filters and a composer, plus an idea page with comments, interest tracking and bookmarks
- **Spaces:** a three-step space creation wizard, and a workspace for each space
- **Inbox:** messages and calls
- **Profile and settings:** notifications, AI and safety preferences

The full route list is in [ROUTES.md](ROUTES.md), and the build notes are in [BUILD_SUMMARY.md](BUILD_SUMMARY.md).

## Design

A sharp, flat look: square corners, no gradients and no shadows. Space Mono for headings and UI, DM Sans for body text, a near-black background (`#09090b`) with an electric lime accent (`#c8ff00`). Cards tilt in 3D with the mouse, and sections animate in on scroll using CSS transforms. The design rules are written down in [DESIGN.md](DESIGN.md), and the original HTML mockups are in `stitch_avera_collaboration_platform/`.

## Tech stack

- Next.js 15 (App Router) and React 19
- TypeScript
- TanStack Query for server state
- Lucide icons
- Vitest for tests

## Run it locally

Requires Node.js 20 or newer.

```bash
npm install
npm run dev
```

By default the app calls the API at `http://localhost:4000`. To point it somewhere else, set the API address in `.env.local`:

```bash
NEXT_PUBLIC_API_BASE_URL=https://your-api.example.com
```

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm test` | Run the Vitest suite |
