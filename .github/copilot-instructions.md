
# Copilot Instructions for React_UI_Demo

## Architecture Overview

- **Frontend**: React (TypeScript) in `src/`.
  - State: Redux Toolkit slices in `src/features/` (e.g., `cartSlice.ts`, `productSlice.ts`).
  - Async data: React Query (`useQuery`, `useMutation`) for API calls in `src/api/`.
  - Routing: React Router, routes in `src/routes/`.
  - UI: Shared components in `src/components/`; pages in `src/pages/`.
  - Styling: CSS modules and global styles in `src/styles/`.
- **Backend**: Python FastAPI (see `backend/`), with Alembic migrations in `alembic/`.

## Developer Workflows

- **Start frontend**: `npm run dev` (Vite, config in `vite.config.ts`).
- **Build frontend**: `npm run build`.
- **Lint**: `npx eslint .` (config: `eslint.config.js`).
- **Backend**: See `backend/README` and `alembic/` for migrations and API startup.
- **Testing**: No formal test suite; add tests in `src/` if needed.


## Project-Specific Patterns

- **State Management**: Use Redux slices for domain logic. Example: `productSlice.ts` for product state, `authSlice.ts` for authentication.
- **API Integration**: All HTTP requests via `src/api/` (e.g., `products.api.ts`). Use React Query for caching and mutation.
- **Forms**: Local state for form data. See `AdminDashboard.tsx` for complex forms (product add/edit, image upload, barcode generation).
- **Product/Set Logic**: Sets use `is_set`, `sizes`, `setCount`, and `sizeQuantities` fields. See `AdminDashboard.tsx` for implementation.
- **Image Handling**: Product images are provided as either `image_base64` (data URL, preferred if present) or `image_url` (fallback). The backend FastAPI endpoint `/products/{product_id}` encodes image blobs as base64 and returns them as `image_base64`. See `Shop.tsx` for frontend logic that prioritizes `image_base64`, then `image_url`, then `image` field, and finally a placeholder.
- **Image Upload**: Images are handled as base64 strings in product forms.
- **Barcode/Label Generation**: Uses `react-barcode` and `jsPDF` for price label generation and PDF export. See `AdminDashboard.tsx`.
- **Authentication**: Redux slice in `features/auth/`, API logic in `api/auth.api.ts`.
- **Category Management**: Categories managed in Redux and local state; see settings section in `AdminDashboard.tsx`.


## Integration Points

- **API Base URL**: Set via `VITE_API_BASE_URL` env variable.
- **External Libraries**: Key dependencies include `@mui/material`, `react-barcode`, `jsPDF`, and React Query.
- **Backend**: FastAPI endpoints (see `backend/`). Product detail endpoint `/products/{product_id}` returns all product fields, including image as `image_base64` (if available) and `image_url`.
- **Image Data Flow**: When displaying product images, always check for `image_base64` first, then `image_url`, then `image`. See `Shop.tsx` for the pattern.

## Examples & References

- **Product CRUD**: See `AdminDashboard.tsx` and `products.api.ts` for add/edit/delete logic.
- **Redux Usage**: See `cartSlice.ts`, `orderSlice.ts`, `productSlice.ts` for slice patterns.
- **Complex Forms**: See product form in `AdminDashboard.tsx` for image upload, barcode, and set logic.
- **Cross-cutting Utilities**: Use `src/utils/` for shared logic (e.g., `validations.ts`).

---
Update this file if you introduce new architectural patterns, workflows, or integration points.
