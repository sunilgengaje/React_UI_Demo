````instructions
---
# AI Coding Agent Instructions for This Codebase

This project is a **React 19 + TypeScript SPA** using Vite, with JWT authentication, Redux for auth state, and React Query for all other async data. The structure is optimized for clarity, security, and rapid iteration.

## Architecture Overview
- **Authentication**: Only `accessToken` and `user` are stored in Redux (`src/features/auth/`). All other server state is managed by React Query. Auth flows (login, refresh, logout) are handled via API wrappers and Redux actions.
- **API Layer**: All HTTP requests go through a single Axios client (`src/api/axiosClient.ts`). This client injects the Bearer token, handles 401/refresh flows, and retries requests after refresh. API wrappers in `src/api/*.api.ts` are thin and return only response data (never side effects or UI logic).
- **Routing**: Uses React Router v7. Sensitive pages are protected with `RequireAuth` (`src/routes/ProtectedRoute.tsx`).
- **Crypto**: AES-GCM helpers in `src/utils/crypto.ts`. Keys are always fetched from the server per session—never hardcode or persist keys client-side.

## Key Patterns & Conventions
- **Redux**: Used only for authentication. Always use `useAppDispatch`/`useAppSelector` from `src/hooks/reduxHooks.ts`—never use raw Redux hooks.
- **React Query**: Use `useQuery(['resource'], fetcher)` for all data except auth. API functions are used inside queries, not directly in components.
- **Component Structure**: Pages are in `src/pages/`, reusable UI in `src/components/`. Protect sensitive pages with `RequireAuth`.
- **API Integration**: Never call Axios directly in components. Always use API wrappers, then React Query. Example: see `src/pages/Shop.tsx` for data fetching pattern.
- **Type Safety**: All Redux state and API responses are typed. See `src/features/auth/authSlice.ts` for examples.

## Developer Workflows
- **Dev server**: `npm run dev` (Vite, default port 5173; check terminal for actual port)
- **Build**: `npm run build` (outputs to `dist/`)
- **Preview**: `npm run preview` (serves production build)
- **Lint**: `npm run lint` (ESLint, not strict)
- **Env vars**: Use `VITE_API_BASE_URL` (must be prefixed with `VITE_` for Vite)

## Integration & Gotchas
- **Token refresh**: 401s are handled by `axiosClient.ts` (queues requests, calls `/auth/refresh` using httpOnly cookie, updates Redux token, retries queue).
- **Crypto**: Use only ephemeral keys from server for AES-GCM. Never hardcode or persist keys client-side.
- **React Query**: Configured for `staleTime: 60s`, `retry: false`, `refetchOnWindowFocus: false` in `src/app/queryClient.ts`.
- **Protected routes**: Always wrap sensitive pages in `RequireAuth`.

## Adding Features
1. Add API fetcher in `src/api/` (return only data, no side effects).
2. Add a page in `src/pages/`, use `useQuery` for data fetching.
3. Protect with `RequireAuth` if needed.
4. For sensitive data, use `src/utils/crypto.ts` with server-provided keys.

## Debugging Tips
- Use Redux DevTools (`store.getState()` in browser console) to inspect auth state.
- Check network tab for `Authorization: Bearer ...` header and 401/refresh flows.
- If dev server port changes, use the `Local:` URL from terminal output.
- Blank page? Check for CORS or missing `VITE_API_BASE_URL`.

---
