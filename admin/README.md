# Tomato Admin

Admin console for the Tomato food-ordering app: add and remove dishes, and track orders from kitchen to doorstep.

- **Add dish** with a drag-and-drop photo, validation and a live preview card
- **Menu** with search, category filters and a confirm-before-delete dialog
- **Orders** with revenue / active / delivered / unpaid stats, status filters, a one-tap status control and quiet auto-refresh every 30 s

Mobile-first: a sidebar on desktop (≥ 990 px), a top bar plus thumb-reach tab bar on phones and tablets.

## Run it

```bash
npm install
npm run dev       # http://localhost:5173
npm run build
npm run lint
```

The backend URL defaults to the hosted API. Point it elsewhere with a `.env.local`:

```
VITE_API_URL=http://localhost:4000
```

## Notes

- The hosted backend sleeps when idle, so the first request can take up to a minute. The UI says so while it waits.
- The backend has no authentication on its admin endpoints (`/api/food/add`, `/api/food/delete`, `/api/order/status`), so anyone who knows the URL can call them. Add auth on the server before relying on this in production.
- Styling lives next to each component (`*.scss`); tokens and primitives are in `src/styles/global.scss`, breakpoints in `src/styles/_breakpoints.scss`.
