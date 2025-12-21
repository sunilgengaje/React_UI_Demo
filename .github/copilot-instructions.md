# Copilot Instructions for React_UI_Demo

## Project Architecture
- **Frontend:** React + TypeScript (Vite)
- **State Management:** Redux Toolkit (see `src/app/store.ts`)
- **API Layer:** All API calls are in `src/api/` (e.g., `products.api.ts`, `auth.api.ts`).
- **Features:** Domain logic is organized in `src/features/` by domain (e.g., `auth`, `ecommerce`, `ui`).
- **Pages:** UI pages are in `src/pages/`. Major admin logic is in `AdminDashboard.tsx`.
- **Components:** Reusable UI in `src/components/`.
- **Styling:** CSS modules and global styles in `src/styles/` and per-component `.css` files.

## Product/Set Quantity Logic
- Products can be added as individual sizes or as "sets" (multiple sizes grouped as one set).
- When adding a set, each selected size counts as 1 toward the set. E.g., S+M+L = 3 for 1 set.
- Users can add 1 set at a time per product. If not using sets, users can specify quantity per size directly.
- See `AdminDashboard.tsx` for the form logic and UI for this pattern.

## Developer Workflows
- **Start Dev Server:** `npm run dev`
- **Build:** `npm run build`
- **Lint:** `npm run lint`
- **Test:** (No test scripts by default; add as needed)
- **API Integration:** Update endpoints in `src/api/` to match backend.
- **State:** Use Redux slices in `src/features/ecommerce/` for cart, product, and order state.

## Conventions & Patterns
- Use React functional components and hooks throughout.
- Prefer Redux Toolkit for state logic; avoid local state for global data.
- Use `@tanstack/react-query` for async data fetching/caching.
- Product objects may include `sets` (for set logic) and `sizes` (for direct size selection).
- Barcodes are auto-generated for products (see `generateBarcode` in `AdminDashboard.tsx`).
- UI modals for add/edit are managed with local state in page components.

## Integration Points
- **Backend:** Expects a FastAPI backend (see sibling `plus_sundari_fast_api_backend/`).
- **API Endpoints:** All API logic is abstracted in `src/api/`.
- **Print Labels:** Uses `react-barcode` for barcode generation/printing.

## Examples
- See `src/pages/AdminDashboard.tsx` for product add/edit logic, set/size handling, and barcode generation.
- See `src/api/products.api.ts` for product API integration.

---
For new features, follow the patterns in `src/features/` and `src/pages/`. For cross-cutting logic, prefer utilities in `src/utils/`.
