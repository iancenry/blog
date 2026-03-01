# Convex & Next.js Features Used

A breakdown of every Convex and Next.js feature used in this application.

---

## Convex Features

### Queries & Mutations

| Feature        | Where                                   | Description                                                                                           |
| -------------- | --------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `query`        | `convex/posts.ts`, `convex/comments.ts` | Defines read-only queries: `getPost`, `getPosts`, `getComments`                                       |
| `mutation`     | `convex/posts.ts`, `convex/comments.ts` | Defines write operations: `createPost`, `generateUploadUrl`, `addComment`, `deleteComment`            |
| `v` validators | `convex/posts.ts`, `convex/comments.ts` | Runtime argument validation with `v.string()`, `v.id('posts')`, `v.id('_storage')`, `v.optional(...)` |
| `ConvexError`  | `convex/posts.ts`, `convex/comments.ts` | Typed errors for auth and authorization failures                                                      |

### Data Fetching (Client)

| Feature             | Where                 | Description                                                                        |
| ------------------- | --------------------- | ---------------------------------------------------------------------------------- |
| `usePreloadedQuery` | `comment-section.tsx` | Hydrates server-preloaded comments on the client — enables SSR + real-time updates |
| `useMutation`       | `comment-section.tsx` | Client-side mutation hooks for `addComment` and `deleteComment`                    |
| `useConvexAuth`     | `navbar.tsx`          | Reads `isAuthenticated` and `isLoading` auth state on the client                   |

### Data Fetching (Server)

| Feature         | Where                                 | Description                                                       |
| --------------- | ------------------------------------- | ----------------------------------------------------------------- |
| `fetchQuery`    | `blog/page.tsx`, `blog/[id]/page.tsx` | Server-side data fetching in React Server Components              |
| `preloadQuery`  | `blog/[id]/page.tsx`                  | Server-side preloading of query data to pass to client components |
| `fetchMutation` | `app/api/actions.ts`                  | Server-side mutation calls inside Next.js Server Actions          |

### Database & Schema

| Feature                        | Where                | Description                                                              |
| ------------------------------ | -------------------- | ------------------------------------------------------------------------ |
| `defineSchema` / `defineTable` | `convex/schema.ts`   | Defines `posts` and `comments` tables with typed fields                  |
| Database indexes               | `convex/schema.ts`   | `comments` table has a `by_post` index for efficient post-scoped queries |
| `.withIndex()`                 | `convex/comments.ts` | Queries comments using the `by_post` index                               |

### File Storage

| Feature                           | Where             | Description                                                   |
| --------------------------------- | ----------------- | ------------------------------------------------------------- |
| `ctx.storage.generateUploadUrl()` | `convex/posts.ts` | Generates a temporary upload URL for client-side file uploads |
| `ctx.storage.getUrl()`            | `convex/posts.ts` | Retrieves a public URL for a stored file by its storage ID    |

### Auth & Components

| Feature                              | Where                                                           | Description                                                          |
| ------------------------------------ | --------------------------------------------------------------- | -------------------------------------------------------------------- |
| `ConvexReactClient`                  | `ConvexClientProvider.tsx`                                      | Instantiates the Convex client with `expectAuth: true`               |
| `ConvexBetterAuthProvider`           | `ConvexClientProvider.tsx`                                      | Wraps the app with Convex + Better Auth context                      |
| `authComponent.safeGetAuthUser(ctx)` | `convex/posts.ts`, `convex/comments.ts`                         | Retrieves the authenticated user inside mutations for authorization  |
| `httpRouter`                         | `convex/http.ts`                                                | Registers Better Auth HTTP routes on the Convex HTTP endpoint        |
| `defineApp` / `defineComponent`      | `convex/convex.config.ts`, `convex/betterAuth/convex.config.ts` | Composes app config and registers `betterAuth` as a Convex component |
| Auth config (`AuthConfig`)           | `convex/auth.config.ts`                                         | Configures Convex authentication providers                           |

---

## Next.js Features

### Routing

| Feature                        | Where                                              | Description                                                     |
| ------------------------------ | -------------------------------------------------- | --------------------------------------------------------------- |
| App Router                     | `app/` directory                                   | File-system based routing with the App Router convention        |
| Route Groups `(shared-layout)` | `app/(shared-layout)/`                             | Groups routes sharing the same layout without affecting the URL |
| Dynamic Routes `[id]`          | `app/(shared-layout)/blog/[id]/`                   | Dynamic segment for individual blog post pages                  |
| Catch-all Routes `[...all]`    | `app/api/auth/[...all]/route.ts`                   | Catches all `/api/auth/*` paths for Better Auth                 |
| Nested Layouts                 | `app/layout.tsx`, `app/(shared-layout)/layout.tsx` | Root layout provides providers; group layout adds the Navbar    |

### Rendering

| Feature                            | Where                                                                              | Description                                                      |
| ---------------------------------- | ---------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| React Server Components            | `blog/page.tsx`, `blog/[id]/page.tsx`, home `page.tsx`                             | Default server components that fetch data without `'use client'` |
| Client Components (`'use client'`) | `ConvexClientProvider.tsx`, `create/page.tsx`, `comment-section.tsx`, `navbar.tsx` | Opt-in client components for interactivity                       |
| `Suspense` + Streaming SSR         | `blog/page.tsx`                                                                    | Wraps async `BlogList` in `<Suspense>` with a skeleton fallback  |
| `useTransition`                    | `create/page.tsx`                                                                  | Non-blocking UI transitions during server action submission      |

### Data & Forms

| Feature                         | Where                            | Description                                                                   |
| ------------------------------- | -------------------------------- | ----------------------------------------------------------------------------- |
| Server Actions (`'use server'`) | `app/api/actions.ts`             | `createPostAction` and `generateImageUploadUrl` for server-side form handling |
| `redirect()`                    | `app/api/actions.ts`             | Server-side redirect to `/blog` after post creation                           |
| Route Handlers (`GET`, `POST`)  | `app/api/auth/[...all]/route.ts` | API route that delegates to Better Auth                                       |

### Navigation & Errors

| Feature                         | Where                     | Description                                               |
| ------------------------------- | ------------------------- | --------------------------------------------------------- |
| `next/link`                     | Many files                | Client-side navigation between pages                      |
| `next/navigation` — `useRouter` | `navbar.tsx`              | Programmatic navigation after logout                      |
| `notFound()`                    | `blog/[id]/page.tsx`      | Programmatic 404 when a post doesn't exist or query fails |
| Custom `not-found.tsx`          | `blog/[id]/not-found.tsx` | Segment-level custom 404 page                             |

### Image & Font Optimization

| Feature            | Where                           | Description                                                       |
| ------------------ | ------------------------------- | ----------------------------------------------------------------- |
| `next/image`       | Blog pages, create page, navbar | Optimized images with `fill`, `priority`, `object-cover`          |
| `remotePatterns`   | `next.config.ts`                | Allows images from Unsplash and Convex cloud storage              |
| `minimumCacheTTL`  | `next.config.ts`                | Image cache TTL set to 60 seconds                                 |
| `next/font/google` | `app/layout.tsx`                | Self-hosted `Geist` and `Geist_Mono` fonts with zero layout shift |

### Configuration

| Feature                          | Where                | Description                                            |
| -------------------------------- | -------------------- | ------------------------------------------------------ |
| `bodySizeLimit` (Server Actions) | `next.config.ts`     | Increased to `5mb` for image uploads                   |
| Async `params` (Next.js 15+)     | `blog/[id]/page.tsx` | Uses `params: Promise<{ id: string }>` pattern         |
| Metadata API                     | `app/layout.tsx`     | `export const metadata` for page title and description |

---

## Auth Stack (Better Auth + Convex)

| Feature                    | Where                       | Description                                                                |
| -------------------------- | --------------------------- | -------------------------------------------------------------------------- |
| `createAuthClient`         | `lib/auth-client.ts`        | Better Auth React client with `convexClient()` plugin                      |
| `authClient.useSession()`  | `comment-section.tsx`       | Client-side session hook for UI gating                                     |
| `authClient.signOut()`     | `navbar.tsx`                | Client-side sign-out with callbacks                                        |
| `convexBetterAuthNextJs()` | `lib/auth-server.ts`        | Server-side helpers: `getToken`, `isAuthenticated`, `fetchAuthQuery`, etc. |
| `getToken()`               | `app/api/actions.ts`        | Retrieves auth token server-side for `fetchMutation` calls                 |
| Email + Password           | `convex/betterAuth/auth.ts` | `emailAndPassword: { enabled: true }`                                      |
