# Convex & Next.js Features Used

A breakdown of every Convex and Next.js feature used in this application, including how things connect and why certain choices were made.

---

## How It All Fits Together

### Request Flow Overview

```
User visits /blog
  → Next.js Server Component renders blog/page.tsx
  → fetchQuery(api.posts.getPosts) calls Convex on the server
  → Convex returns posts (with resolved image URLs from file storage)
  → HTML streams to the browser with <Suspense> skeleton shown first

User clicks a blog post → /blog/[id]
  → Server Component runs Promise.all:
      - fetchQuery(api.posts.getPost) — fetches the post
      - preloadQuery(api.comments.getComments) — prefetches comments
  → Post content renders as static HTML (server)
  → Comments hydrate on the client via usePreloadedQuery (real-time from here)

User creates a post via /create
  → Client form collects title, content, optional image
  → If image: client calls generateUploadUrl mutation → uploads directly to Convex storage
  → Server Action (createPostAction) calls fetchMutation(api.posts.createPost) with auth token
  → redirect('/blog') sends user back to the listing
```

### Why `fetchQuery` vs `preloadQuery` vs `useQuery`?

- **`fetchQuery`** — Used in Server Components to fetch data during SSR. The data is rendered into HTML on the server. No real-time updates — it's a one-shot fetch. Used for the blog listing and post content because those don't need live updates.
- **`preloadQuery` + `usePreloadedQuery`** — The best of both worlds. Data is fetched on the server (no loading flash), then handed to a client component that subscribes to real-time updates. Used for comments because they need to appear instantly for all users when someone posts one.
- **`useQuery`** — Pure client-side. Subscribes to real-time data but shows a loading state on first render. Not used here because `usePreloadedQuery` gives us SSR + real-time.
- **`fetchMutation`** — Used in Server Actions where we need to call a Convex mutation from server-side code (e.g., creating a post with an auth token).

### Auth Flow

```
Signup/Login
  → Client calls Better Auth endpoints via authClient (lib/auth-client.ts)
  → Requests hit /api/auth/[...all] route handler → delegates to Better Auth
  → Better Auth uses the Convex adapter to store user/session in Convex tables
  → Auth token is returned and managed by ConvexBetterAuthProvider

Protected mutation (e.g., creating a post)
  → Server Action calls getToken() to retrieve the auth token from cookies
  → Passes token to fetchMutation() so Convex can verify the user
  → Inside the mutation, authComponent.safeGetAuthUser(ctx) resolves the user
  → If no user → throws ConvexError('Not authenticated')

Client-side auth state
  → useConvexAuth() in navbar reads isAuthenticated to show Login/Logout
  → authClient.useSession() in comments reads the session to gate the comment form
  → authClient.signOut() triggers logout with onSuccess/onError callbacks
```

---

## Convex Features

### Queries & Mutations

> Convex uses `query` for reads and `mutation` for writes. Both are defined as plain functions with typed arguments validated at runtime by `v` validators. This means invalid data is rejected before your handler code even runs.

| Feature        | Where                                   | Description                                                                                           |
| -------------- | --------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `query`        | `convex/posts.ts`, `convex/comments.ts` | Defines read-only queries: `getPost`, `getPosts`, `getComments`                                       |
| `mutation`     | `convex/posts.ts`, `convex/comments.ts` | Defines write operations: `createPost`, `generateUploadUrl`, `addComment`, `deleteComment`            |
| `v` validators | `convex/posts.ts`, `convex/comments.ts` | Runtime argument validation with `v.string()`, `v.id('posts')`, `v.id('_storage')`, `v.optional(...)` |
| `ConvexError`  | `convex/posts.ts`, `convex/comments.ts` | Typed errors for auth and authorization failures                                                      |

### Data Fetching (Client)

> Client-side hooks automatically subscribe to Convex's real-time sync. When any mutation changes data that a query depends on, all subscribed clients update instantly — no polling, no manual refetch.

| Feature             | Where                 | Description                                                                        |
| ------------------- | --------------------- | ---------------------------------------------------------------------------------- |
| `usePreloadedQuery` | `comment-section.tsx` | Hydrates server-preloaded comments on the client — enables SSR + real-time updates |
| `useMutation`       | `comment-section.tsx` | Client-side mutation hooks for `addComment` and `deleteComment`                    |
| `useConvexAuth`     | `navbar.tsx`          | Reads `isAuthenticated` and `isLoading` auth state on the client                   |

### Data Fetching (Server)

> Server-side fetching runs during SSR. `fetchQuery` is a one-shot call (no subscription). `preloadQuery` fetches data on the server but produces a token that `usePreloadedQuery` can hydrate into a live subscription on the client.

| Feature         | Where                                 | Description                                                       |
| --------------- | ------------------------------------- | ----------------------------------------------------------------- |
| `fetchQuery`    | `blog/page.tsx`, `blog/[id]/page.tsx` | Server-side data fetching in React Server Components              |
| `preloadQuery`  | `blog/[id]/page.tsx`                  | Server-side preloading of query data to pass to client components |
| `fetchMutation` | `app/api/actions.ts`                  | Server-side mutation calls inside Next.js Server Actions          |

### Database & Schema

> Convex schemas are defined in code and enforced at runtime. Indexes make queries fast — without the `by_post` index, fetching comments for a post would scan the entire table.

| Feature                        | Where                | Description                                                              |
| ------------------------------ | -------------------- | ------------------------------------------------------------------------ |
| `defineSchema` / `defineTable` | `convex/schema.ts`   | Defines `posts` and `comments` tables with typed fields                  |
| Database indexes               | `convex/schema.ts`   | `comments` table has a `by_post` index for efficient post-scoped queries |
| `.withIndex()`                 | `convex/comments.ts` | Queries comments using the `by_post` index                               |

### File Storage

> Convex file storage works in two steps: (1) generate a temporary upload URL, (2) the client uploads directly to Convex. This avoids routing large files through your Next.js server. The stored file's ID is saved on the post, and `getUrl()` resolves it to a public URL at read time.

| Feature                           | Where             | Description                                                   |
| --------------------------------- | ----------------- | ------------------------------------------------------------- |
| `ctx.storage.generateUploadUrl()` | `convex/posts.ts` | Generates a temporary upload URL for client-side file uploads |
| `ctx.storage.getUrl()`            | `convex/posts.ts` | Retrieves a public URL for a stored file by its storage ID    |

### Auth & Components

> Better Auth is integrated as a Convex component — it has its own schema, config, and runs inside the Convex runtime. The `httpRouter` exposes auth endpoints (sign-in, sign-up, session) over HTTP. On the Next.js side, `ConvexBetterAuthProvider` wires auth tokens into every Convex request automatically.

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

> The App Router uses the filesystem to define routes. Route groups like `(shared-layout)` let you share a layout (Navbar) across multiple pages without the group name appearing in the URL. Dynamic segments `[id]` capture URL parameters, and catch-all segments `[...all]` match any sub-path.

| Feature                        | Where                                              | Description                                                     |
| ------------------------------ | -------------------------------------------------- | --------------------------------------------------------------- |
| App Router                     | `app/` directory                                   | File-system based routing with the App Router convention        |
| Route Groups `(shared-layout)` | `app/(shared-layout)/`                             | Groups routes sharing the same layout without affecting the URL |
| Dynamic Routes `[id]`          | `app/(shared-layout)/blog/[id]/`                   | Dynamic segment for individual blog post pages                  |
| Catch-all Routes `[...all]`    | `app/api/auth/[...all]/route.ts`                   | Catches all `/api/auth/*` paths for Better Auth                 |
| Nested Layouts                 | `app/layout.tsx`, `app/(shared-layout)/layout.tsx` | Root layout provides providers; group layout adds the Navbar    |

### Rendering

> Components are Server Components by default — they run on the server, can `await` data, and send HTML to the browser. Adding `'use client'` opts a component into client-side rendering for interactivity (hooks, event handlers, real-time subscriptions). `Suspense` enables streaming — the server sends a skeleton immediately and streams in the real content when data is ready.

| Feature                            | Where                                                                              | Description                                                      |
| ---------------------------------- | ---------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| React Server Components            | `blog/page.tsx`, `blog/[id]/page.tsx`, home `page.tsx`                             | Default server components that fetch data without `'use client'` |
| Client Components (`'use client'`) | `ConvexClientProvider.tsx`, `create/page.tsx`, `comment-section.tsx`, `navbar.tsx` | Opt-in client components for interactivity                       |
| `Suspense` + Streaming SSR         | `blog/page.tsx`                                                                    | Wraps async `BlogList` in `<Suspense>` with a skeleton fallback  |
| `useTransition`                    | `create/page.tsx`                                                                  | Non-blocking UI transitions during server action submission      |

### Data & Forms

> Server Actions (`'use server'`) let you define server-side functions that can be called directly from client components — no API route needed. The create post flow uses a Server Action to handle form submission, call Convex mutations with the auth token, and redirect on success.

| Feature                         | Where                            | Description                                                                   |
| ------------------------------- | -------------------------------- | ----------------------------------------------------------------------------- |
| Server Actions (`'use server'`) | `app/api/actions.ts`             | `createPostAction` and `generateImageUploadUrl` for server-side form handling |
| `redirect()`                    | `app/api/actions.ts`             | Server-side redirect to `/blog` after post creation                           |
| Route Handlers (`GET`, `POST`)  | `app/api/auth/[...all]/route.ts` | API route that delegates to Better Auth                                       |

### Navigation & Errors

> `notFound()` throws a special exception that Next.js catches to render the nearest `not-found.tsx` file. We call it both when `fetchQuery` returns null (post doesn't exist) and in the `catch` block (invalid Convex ID). This prevents unhandled errors from showing raw stack traces.

| Feature                         | Where                     | Description                                               |
| ------------------------------- | ------------------------- | --------------------------------------------------------- |
| `next/link`                     | Many files                | Client-side navigation between pages                      |
| `next/navigation` — `useRouter` | `navbar.tsx`              | Programmatic navigation after logout                      |
| `notFound()`                    | `blog/[id]/page.tsx`      | Programmatic 404 when a post doesn't exist or query fails |
| Custom `not-found.tsx`          | `blog/[id]/not-found.tsx` | Segment-level custom 404 page                             |

### Image & Font Optimization

> `next/image` automatically optimizes images (resizing, format conversion, lazy loading). `remotePatterns` whitelists external domains. `next/font` self-hosts Google Fonts at build time — no external requests at runtime, no layout shift.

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

> Better Auth handles user management (signup, login, sessions) and is integrated into Convex as a component. On the client, `authClient` provides hooks for session state and sign-out. On the server, `getToken()` extracts the auth token from cookies so Server Actions can make authenticated Convex calls.

| Feature                    | Where                       | Description                                                                |
| -------------------------- | --------------------------- | -------------------------------------------------------------------------- |
| `createAuthClient`         | `lib/auth-client.ts`        | Better Auth React client with `convexClient()` plugin                      |
| `authClient.useSession()`  | `comment-section.tsx`       | Client-side session hook for UI gating                                     |
| `authClient.signOut()`     | `navbar.tsx`                | Client-side sign-out with callbacks                                        |
| `convexBetterAuthNextJs()` | `lib/auth-server.ts`        | Server-side helpers: `getToken`, `isAuthenticated`, `fetchAuthQuery`, etc. |
| `getToken()`               | `app/api/actions.ts`        | Retrieves auth token server-side for `fetchMutation` calls                 |
| Email + Password           | `convex/betterAuth/auth.ts` | `emailAndPassword: { enabled: true }`                                      |
