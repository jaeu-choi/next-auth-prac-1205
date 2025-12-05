# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Tech Stack

- **Next.js 16.0.7** with App Router and React Server Components
- **React 19.2.0** with `useActionState` for forms
- **TypeScript 5** with strict mode
- **Tailwind CSS 4** with PostCSS plugin
- **shadcn/ui** components (New York style, Radix UI-based)
- **Backend API**: http://localhost:4000 (via `NEXT_PUBLIC_API_URL`)

## Development Commands

```bash
npm run dev      # Start development server (http://localhost:3000)
npm run build    # Production build
npm run start    # Start production server
npm run lint     # Run ESLint
```

## Architecture

This project follows **Feature-Sliced Design (FSD)** with clear layer separation:

- **app/**: Next.js App Router (pages and API routes)
- **src/app/**: App-wide providers and configuration
- **src/pages/**: Page compositions
- **src/widgets/**: Complex UI blocks (e.g., Header)
- **src/features/**: User-facing features (e.g., auth)
- **src/entities/**: Business entities (e.g., session)
- **src/shared/**: Reusable infrastructure (API client, utilities, UI components)

### Path Aliases

```typescript
@/*          → Root directory
@/src        → src directory
@app/*       → src/app
@pages/*     → src/pages
@widgets/*   → src/widgets
@features/*  → src/features
@entities/*  → src/entities
@shared/*    → src/shared
```

## Authentication Architecture

**Token-based JWT authentication with cookie storage:**

### Key Components

1. **Middleware** (`middleware.ts`):
   - Cookie-based route protection (checks token existence only)
   - Public routes: `/`, `/login`, `/rockets`, `/fresh`, `/buy-again`
   - Protected routes: `/dashboard` + all others by default
   - Redirects to `/login?from=<path>` when unauthenticated

2. **Data Access Layer** (`src/shared/lib/auth/dal.ts`):
   - `verifySession()`: Cached session validation (checks expiration, not signature)
   - Returns: `authenticated | refresh_needed | unauthenticated`
   - `getAuthenticatedSession()`: Protected page helper (throws/redirects on failure)

3. **Server Actions** (`src/features/auth/api/actions.ts`):
   - `login()`: Form-based login with `useActionState`
   - `logout()`: Clears cookies and redirects
   - Uses httpOnly cookies (secure in production)

4. **Token Refresh**:
   - Client: `SessionRefreshBoundary` component catches expired sessions
   - API Route: `/api/auth/refresh-session` forwards refresh to backend
   - Client: `apiClient()` automatically retries on 401 with refresh

5. **API Client** (`src/shared/api/client.ts`):
   - Fetch wrapper with 401 interceptor
   - Automatic token refresh and retry logic
   - Prevents refresh loops with `skipRefresh` flag

### Authentication Flow

1. User submits login → Server Action → Backend API → httpOnly cookies set
2. Middleware checks cookie presence on navigation
3. Server components call `verifySession()` for actual validation
4. Expired tokens trigger refresh via `SessionRefreshBoundary`
5. API 401 errors auto-retry after refresh

### Security Features

- HttpOnly cookies (XSS protection)
- Secure flag in production (HTTPS only)
- SameSite: lax (CSRF mitigation)
- Server-only validation (`"server-only"` package)
- 30-second expiration buffer
- Token rotation support

## Code Patterns

### Server Components (Default)

```typescript
// Async server component with direct data fetching
export default async function Page() {
  const session = await verifySession();
  // Fetch data directly, no client state needed
  return <div>...</div>;
}
```

### Client Components

```typescript
"use client";
// Only when needed for interactivity
export function InteractiveButton() {
  return <Button onClick={...}>Click me</Button>;
}
```

### Server Actions

```typescript
"use server";
export async function myAction(prevState: any, formData: FormData) {
  // Server-side mutation
  const result = await apiClient("/api/endpoint", { ... });
  return { success: true, data: result };
}
```

### Protected Pages

```typescript
import { getAuthenticatedSession } from "@shared/lib/auth/dal";

export default async function ProtectedPage() {
  const { user } = await getAuthenticatedSession();
  // Automatically redirects if unauthenticated
  return <div>Welcome {user.name}</div>;
}
```

## File Organization

- Each feature/entity has `index.ts` barrel exports
- Use `types.ts` for TypeScript definitions
- Use `actions.ts` for Server Actions
- Use `client.ts` for API/service clients
- Separate client/server code with `"use client"` and `"server-only"`

## Important Notes

- **No global state management**: Relies on React Server Components + Server Actions
- **Server-first**: Default to Server Components; only use `"use client"` when necessary
- **Type safety**: Use discriminated unions for state (e.g., session states)
- **Cookie TTLs**: Access token = 1 hour, Refresh token = 7 days
- **Middleware**: Fast cookie checks; full validation happens in Server Components
- **UI text**: Primarily in Korean

## Known Issues

- Folder typo: `/app/buy-agian/` should be `/app/buy-again/`
- No test infrastructure configured yet
