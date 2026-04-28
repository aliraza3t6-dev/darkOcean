# Dark Ocean Backend (PHP + MySQL)

This is Phase 1 backend scaffolding for Dark Ocean.

## Included

- Session-based auth APIs
- Products APIs (public list/details, admin CRUD)
- MySQL schema and optional seed script

## Folder map

- `backend/config.php` app + database config
- `backend/lib/` shared helpers
- `backend/api/auth/` auth endpoints
- `backend/api/products/` products endpoints
- `backend/schema.sql` database schema
- `backend/seed.sql` optional starter data

## Quick setup

1. Create a MySQL database (example: `dark_ocean`).
2. Import:
   - `backend/schema.sql`
   - optional `backend/seed.sql`
3. Update DB credentials in `backend/config.php`.
4. Serve project through PHP (XAMPP/WAMP/Laragon or `php -S`).

Example using PHP built-in server from project root:

```bash
php -S localhost:8080
```

Then API base can be used as:

- `http://localhost:8080/backend/api/auth/login.php`
- `http://localhost:8080/backend/api/auth/forgot.php`
- `http://localhost:8080/backend/api/products/list.php`
- `http://localhost:8080/backend/api/orders/list.php`

## Demo accounts from `seed.sql`

- Admin: `admin@darkocean.com` / `DarkOcean123`
- User: `user@darkocean.com` / `OceanUser123`

Notes:

- New signups use bcrypt password hashing.
- Seeded demo users use SHA-256 compatibility hashes for easy import testing.
