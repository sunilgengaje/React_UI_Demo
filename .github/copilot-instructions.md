````instructions
# AI Coding Instructions for Financial App (concise)

This repo is a React + TypeScript SPA built with Vite. Auth state lives in Redux (access token + user), all other async data is handled by React Query. HTTP calls go through `src/api/axiosClient.ts` which injects the bearer token and handles 401 → refresh flows.

Quick facts
- Dev server: `npm run dev` (Vite). It prefers port `5173` but will pick another port if occupied (example: `http://localhost:5174/`). Check the terminal output for the actual `Local:` URL.
- Build: `npm run build` → `tsc -b && vite build` (outputs `dist/`).
- Preview: `npm run preview` runs `vite preview` (view production build locally).

Key files to look at
- `src/api/axiosClient.ts` — token injection, 401 queue + refresh logic (critical for auth flows).
- `src/features/auth/authSlice.ts` & `src/features/auth/useAuth.ts` — how access token and user are stored/updated.
- `src/hooks/reduxHooks.ts` — typed `useAppDispatch` / `useAppSelector` (use these everywhere).
- `src/pages/*` and `src/routes/ProtectedRoute.tsx` — how pages are composed and protected.
- `src/utils/crypto.ts` — AES-GCM helpers (ephemeral keys; do NOT hardcode keys).

Troubleshooting: dev server not opening localhost
- Always run `npm run dev` and read its output. If you see `Port 5173 is in use, trying another one...` open the `Local:` URL shown in the terminal (e.g. `http://localhost:5174/`).
- To force a specific port: `vite --port 5173` or `npm run dev -- --port 5173`.
- If the page is blank but server is running: check browser console for CORS or missing `VITE_API_BASE_URL` issues (use `import.meta.env.VITE_API_BASE_URL`).

Conventions & patterns specific to this repo
- Redux stores only auth: `accessToken` and `user`. All other server state should use React Query (see `src/app/queryClient.ts`).
- API wrapper functions are thin: `src/api/*.api.ts` should return the response data and be used inside `useQuery`.
- Always use typed hooks: `useAppDispatch` / `useAppSelector` — avoid raw `useDispatch` / `useSelector`.
- Refresh flow relies on httpOnly refresh cookie set by backend. The client calls `/auth/refresh` (server must set cookie).

How to add a new data-backed page (example)
1. Add fetcher in `src/api/<resource>.api.ts` returning `data` from axios client.
2. Add page in `src/pages/` and use `useQuery(['resourceName'], fetcher)`.
3. Wrap route with `RequireAuth` if it needs authentication (`src/routes/ProtectedRoute.tsx`).

If you need more context
- Open `src/api/axiosClient.ts` first to understand request/response interceptors.
- Use `store.getState()` in the browser console (Redux DevTools) to inspect `auth` state while debugging.

If anything here is unclear or you want a longer, more detailed agent guide, say which area to expand (auth flow, axios client, or dev/startup troubleshooting).

````
# AI Coding Instructions for Financial App

## Project Architecture

This is a **React + TypeScript + Vite SPA** with JWT-based authentication and REST API integration. It combines Redux for auth state management with React Query for async data fetching.

### Core Stack
- **Frontend**: React 19, TypeScript, Vite (fast HMR dev)
- **State Management**: Redux Toolkit (auth state only) + React Query (async queries)
- **HTTP Client**: Axios with token refresh interceptor
- **Routing**: React Router v7 with protected routes
- **Security**: JWT tokens, httpOnly cookies for refresh tokens, AES-GCM encryption utilities

### Data Flow
1. **Auth Layer** (`src/features/auth/`): Redux stores access token + user. `useAuth` hook handles login/logout.
2. **API Layer** (`src/api/`): Axios instance with request interceptor that injects Bearer token from Redux state.
3. **Response Interceptor** (`axiosClient.ts`): On 401, queues requests and attempts silent refresh using httpOnly cookie.
4. **Pages** (`src/pages/`): Use `useQuery` (React Query) for data fetching; `RequireAuth` wrapper enforces token presence.

### Key Files & Patterns

| File | Purpose |
|------|---------|
| `src/app/store.ts` | Redux store config with `auth` reducer |
| `src/api/axiosClient.ts` | Axios instance with token injection & 401 refresh logic |
| `src/features/auth/authSlice.ts` | Redux slice: `setCredentials`, `setToken`, `logout` actions |
| `src/hooks/reduxHooks.ts` | Typed Redux hooks: `useAppDispatch`, `useAppSelector` |
| `src/features/auth/useAuth.ts` | Composable `login()` / `logout()` methods |
| `src/routes/ProtectedRoute.tsx` | `RequireAuth` wrapper component checking Redux token presence |
| `src/api/accounts.api.ts` | Example API function using axios client |
| `src/utils/crypto.ts` | AES-GCM encryption (ephemeral keys from server, never hardcoded) |

## Developer Workflows

### Build & Dev
```bash
npm run dev          # Vite dev server with HMR at localhost:5173
npm run build        # tsc -b && vite build → dist/
npm run lint         # ESLint check (recommended before commit)
npm run preview      # Preview production build locally
```

### Environment Variables
- `VITE_API_BASE_URL`: Backend API base URL (e.g., `http://localhost:3000/api`)
- Must be prefixed with `VITE_` for Vite to expose to client

## Project Conventions

### Redux & State
- **Auth state only** in Redux (`accessToken`, `user`). All other async data via React Query.
- Redux hooks are **typed** via `useAppDispatch` / `useAppSelector` (never raw Redux hooks).
- Slices use `setCredentials` for login, `logout` for clearing state.

### API Calls
- All HTTP via Axios client (`src/api/axiosClient.ts`), which auto-injects Bearer token.
- API functions are thin wrappers (`src/api/*.api.ts`) returning promise of response data.
- Components use `useQuery` from React Query; **never direct axios calls**.

### Component Patterns
- Use `useAppSelector` to read auth state (token, user).
- Use `useAuth` hook for login/logout operations.
- Use `useQuery(['resourceName'], fetchFunction)` for data; destructure `{ data, isLoading, isError }`.
- Protected pages wrapped in `RequireAuth` (checks Redux token, redirects to `/login` if missing).

### Type Safety
- All Redux state & API responses **should be typed** via `interface` (auth types in `authSlice.ts`).
- Typed Redux hooks enforce type-safe dispatch/select.
- ESLint: recommended (not strict); React Hooks plugin enabled.

## Integration Points & Gotchas

### Token Refresh Flow
1. Request interceptor injects `Authorization: Bearer <token>` from Redux state.
2. On 401 response: response interceptor queues pending requests, calls `/auth/refresh` (httpOnly cookie sent automatically).
3. Server returns new access token; queue is retried.
4. Redux state is updated via `setToken` action.
5. **httpOnly refresh cookie must be set by server** in login response; client cannot access or set it.

### React Query Config
- `staleTime: 60s`; `retry: false` (manual error handling); `refetchOnWindowFocus: false`.
- Queries keyed by string array: `['accounts']`, `['users', id]` for scoping.

### Crypto Utilities
- `src/utils/crypto.ts` provides AES-GCM encryption for sensitive payloads.
- **Critical**: Never hardcode AES keys. Always fetch ephemeral keys from server via authenticated endpoint.
- Safe pattern: client requests key → encrypts data → sends → server decrypts & deletes key.

### Environment & Build
- Vite uses `import.meta.env` for environment variables (not `process.env`).
- TypeScript strict checks enabled; always define types for function params/returns.

## When Adding Features

1. **New Page**: Create in `src/pages/`, protect with `RequireAuth` if needed.
2. **New Data Source**: Add API function in `src/api/`, use `useQuery` in component.
3. **Auth State Changes**: Extend `authSlice.ts` reducers; use `useAppDispatch` to dispatch actions.
4. **Protected Routes**: Wrap in `RequireAuth` component; it checks Redux token.
5. **Sensitive Data**: Use `src/utils/crypto.ts` AES-GCM with server-provided ephemeral keys.

## Testing & Debugging

- **HMR Works**: Edit React/TS files; browser auto-updates.
- **Redux DevTools**: Use `store.getState()` in console to inspect auth state.
- **Network Requests**: Check browser DevTools Network tab; requests should include `Authorization: Bearer ...` header.
- **401 Handling**: Verify refresh endpoint returns new token; pending requests auto-retry.
