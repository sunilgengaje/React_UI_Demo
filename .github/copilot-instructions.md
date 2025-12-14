````instructions
---
# AI Coding Agent Instructions for This Codebase

This project is a **React 19 + TypeScript SPA** using Vite, with JWT authentication, Redux for auth state, and React Query for all other async data. It is structured for clarity, security, and rapid iteration.

## Architecture Overview
- **Auth**: Redux stores only `accessToken` and `user` (`src/features/auth/`). All other server state is managed by React Query.
- **API**: All HTTP via a single Axios client (`src/api/axiosClient.ts`) that injects the Bearer token and handles 401/refresh flows. API wrappers in `src/api/*.api.ts` are thin and return only response data.
- **Routing**: React Router v7, with protected routes via `RequireAuth` (`src/routes/ProtectedRoute.tsx`).
- **Crypto**: AES-GCM helpers in `src/utils/crypto.ts` (never hardcode keys; always fetch ephemeral keys from server).

## Key Patterns & Conventions
- **Redux**: Only for auth. Use `useAppDispatch`/`useAppSelector` from `src/hooks/reduxHooks.ts` (never raw Redux hooks).
- **React Query**: Use `useQuery(['resource'], fetcher)` for all data except auth. API functions should be used inside queries, not directly in components.
- **Component Structure**: Pages in `src/pages/`, reusable UI in `src/components/`. Protect sensitive pages with `RequireAuth`.
- **API Integration**: Never call Axios directly in components. Always go through API wrapper, then use with React Query.
- **Type Safety**: All Redux state and API responses should be typed. See `authSlice.ts` for example.

## Developer Workflows
- **Dev server**: `npm run dev` (Vite, usually on port 5173; check terminal for actual port)
- **Build**: `npm run build` (outputs to `dist/`)
- **Preview**: `npm run preview` (serves production build)
- **Lint**: `npm run lint` (ESLint, not strict)
- **Env vars**: Use `VITE_API_BASE_URL` (must be prefixed with `VITE_` for Vite)

## Integration & Gotchas
- **Token refresh**: 401s are handled by `axiosClient.ts` (queues requests, calls `/auth/refresh` using httpOnly cookie, updates Redux token, retries queue).
- **Crypto**: Use only ephemeral keys from server for AES-GCM. Never hardcode or persist keys client-side.
- **React Query**: Configured for `staleTime: 60s`, `retry: false`, `refetchOnWindowFocus: false`.
- **Protected routes**: Always wrap sensitive pages in `RequireAuth`.

## Adding Features
1. Add API fetcher in `src/api/` (return only data).
2. Add page in `src/pages/`, use `useQuery` for data.
3. Protect with `RequireAuth` if needed.
4. For sensitive data, use `src/utils/crypto.ts` with server-provided keys.

## Debugging Tips
- Use Redux DevTools (`store.getState()` in browser console) to inspect auth state.
- Check network tab for `Authorization: Bearer ...` header and 401/refresh flows.
- If dev server port changes, use the `Local:` URL from terminal output.
- Blank page? Check for CORS or missing `VITE_API_BASE_URL`.

---
