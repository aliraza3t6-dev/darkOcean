# Dark Ocean (Frontend + PHP Backend Phase 1)

Dark Ocean is a premium multi-page ecommerce frontend built with vanilla HTML, CSS, and JavaScript.

## What is included

- Responsive storefront pages (`index`, `shop`, `product`, `cart`, `checkout`, `success`)
- Demo authentication flow (`login`, `admin`)
- Admin-side product management (create/edit/delete local catalog)
- URL-synced shop filters and search
- Mini cart, cart quantity controls, and checkout validation
- Local order creation and order confirmation summary
- Contact form with local inquiry storage
- Toast notifications and animated page transitions
- PHP + MySQL backend scaffolding (`backend/`) with auth and products APIs

## Project structure

- `assets/` static images and logos
- `css/` page and shared styles
- `js/` page logic and shared app state
- `*.html` multipage frontend entry points
- `backend/` PHP API layer + schema + seed scripts

## Local development

Use any static server (for example VS Code Live Server) and open `index.html`.

## Demo credentials

- User: `user@darkocean.com` / `OceanUser123`
- Admin: `admin@darkocean.com` / `DarkOcean123`

## Notes

- Frontend currently runs with localStorage by default.
- Backend Phase 1 is now added in `backend/` and can be integrated page-by-page.
