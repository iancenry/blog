# Blog App

A full-stack blog application built with Next.js and Convex, featuring real-time comments, image uploads, and authentication.

## Tech Stack

- **Framework:** Next.js 16 (App Router)
- **Database & Backend:** Convex
- **Authentication:** Better Auth (via `@convex-dev/better-auth`)
- **Styling:** Tailwind CSS 4, shadcn/ui, Radix UI
- **Forms:** React Hook Form + Zod validation
- **Language:** TypeScript

## Features

- **Blog posts** — Create and browse posts with optional image uploads (stored in Convex)
- **Real-time comments** — Leave comments on posts with instant updates via Convex subscriptions (`usePreloadedQuery`)
- **Authentication** — Sign up, log in, and log out with Better Auth
- **Dark mode** — Theme toggle with `next-themes`
- **Responsive UI** — Built with shadcn/ui components (cards, avatars, dialogs, etc.)

## Getting Started

### Prerequisites

- Node.js 20+
- pnpm

### Setup

1. **Install dependencies:**

   ```bash
   pnpm install
   ```

2. **Set up environment variables:**

   Create a `.env.local` file with your Convex and Better Auth credentials:

   ```
   NEXT_PUBLIC_CONVEX_URL=<your-convex-url>
   BETTER_AUTH_SECRET=<your-secret>
   BETTER_AUTH_URL=<your-app-url>
   ```

3. **Run the dev server:**

   ```bash
   pnpm dev
   ```

   This starts both the Next.js dev server and the Convex dev server concurrently.

## Project Structure

```
app/
  (shared-layout)/       # Pages with shared navbar layout
    page.tsx             # Home page
    blog/
      page.tsx           # Blog listing
      [id]/
        page.tsx         # Blog post detail + comments
        not-found.tsx    # 404 for invalid posts
    create/
      page.tsx           # Create a new post
  auth/                  # Login & signup pages
  api/                   # Server actions & auth route handler
  components/
    ui/                  # shadcn/ui components
    web/                 # App components (navbar, comments, etc.)
  schemas/               # Zod validation schemas
convex/
  schema.ts              # Database schema (posts, comments)
  posts.ts               # Post queries & mutations
  comments.ts            # Comment queries & mutations
  betterAuth/            # Better Auth adapter & config
lib/
  auth-client.ts         # Client-side auth
  auth-server.ts         # Server-side auth
  utils.ts               # Utility functions
```
