# E-Commerce Microservices Application

## Services
- user-service: 4000 (auth, users)
- product-service: 4001
- cart-service: 4002
- order-service: 4003
- payment-service: 4004
- inventory-service: 4005
- frontend: 5173 (Vite + React)

## Prerequisites
- Node.js 18+
- MySQL 8+

## Database setup
This Windows setup uses an isolated MySQL instance on port 3307 so it does not
change the existing MySQL80 instance on port 3306. The `ecommerce` schema and
sample data are initialized in `%LOCALAPPDATA%\EcommersMySQL`.

Start the isolated database from the `app` directory and leave that terminal
open:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\database\start-local-mysql.ps1
```

The backend service `.env` files are configured to use this local instance.
Its MySQL administrator password is stored locally at
`%LOCALAPPDATA%\EcommersMySQL\root-password.txt`; do not share or commit it.

## Environment variables
Each backend service reads:
- DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME
- PORT
- Service URLs (e.g. CART_SERVICE_URL, etc.)
- JWT_SECRET (user-service)

Frontend reads VITE_*_URL.

## Run locally
Start the isolated database first. Then open a separate terminal for each
service, change into its directory, and run `npm start`. Do the same for the
frontend with `npm run dev` from `frontend`.

## Admin login
- Email: admin@example.com
- Password: admin123

## Health checks
GET http://localhost:<port>/health
