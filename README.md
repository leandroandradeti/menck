# MENCK — Hot Roll & Pastelaria

<div align="center">

**Leandro Andrade**

[GitHub](https://github.com/leandroandradeti) · [LinkedIn](https://www.linkedin.com/in/leandroandradeti/)

</div>

![MENCK storefront preview](docs/portfolio-screenshot.png)

MENCK is a Next.js application for a public food catalog and an administrative dashboard. It provides product browsing, cart and checkout flow, order management, catalog administration, reports, and configurable WhatsApp contact.

The project uses a JSON-file persistence layer instead of a database or ORM. This keeps local development simple, but it also means that production writes require a persistent external storage solution.

## Overview

The application has two main experiences:

- **Public storefront:** catalog browsing, category/search filters, list or card view, cart, checkout, and WhatsApp handoff.
- **Administrative dashboard:** login, order status changes, reports, product/category management, settings, image upload, and catalog import/export.

The public interface and the dashboard are implemented with existing HTML, CSS, and JavaScript files served by React/Next.js page wrappers.

## Features

- Public catalog with category filters and text search.
- Configurable list or card menu view.
- Persistent browser cart and theme preference.
- Checkout with idempotency through a client-generated checkout token.
- Order creation and WhatsApp handoff.
- Single environment-backed administrator account.
- HMAC-signed, HTTP-only administrative session cookie.
- Order filtering, status transitions, status history, and reports.
- Product and category CRUD, product options, and image upload.
- Catalog JSON export and import.
- Configurable WhatsApp number and default menu view.
- Explicit `503` response when a write is attempted on Vercel.

## Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React 19, Next.js 16 App Router, HTML, CSS, JavaScript |
| Language | TypeScript 7 |
| Backend | Next.js Route Handlers, Node.js APIs |
| Data access | JSON files through a small repository abstraction |
| Validation | Zod |
| Image processing | Sharp |
| Authentication | HMAC-signed session cookie and environment-backed credentials |
| Testing | Node.js `node:test`, `tsx` |
| Runtime package manager | npm |

No SQL database, ORM, Prisma, Docker configuration, or CI/CD pipeline is included.

## Architecture

```mermaid
flowchart TD
    Browser[Browser]
    Storefront[Public HTML/CSS/JS]
    Dashboard[Admin HTML/CSS/JS]
    React[Next.js React page wrappers]
    API[Catch-all Next.js route handler]
    Services[TypeScript services]
    Repository[JsonRepository]
    JSON[(src/data JSON files)]
    Uploads[(public/uploads static assets)]

    Browser --> Storefront
    Browser --> Dashboard
    Browser --> Uploads
    Storefront --> React
    Dashboard --> React
    React --> API
    API --> Services
    Services --> Repository
    Repository --> JSON
```

### Responsibilities

- `src/app/page.tsx` wraps the public `public/index.html` interface.
- `src/app/admin/[[...section]]/page.tsx` wraps the administrative interface.
- `src/app/api/[...path]/route.ts` exposes the HTTP API and performs authentication and request validation.
- `src/services` contains catalog, order, settings, and authentication rules.
- `src/repositories/json.repository.ts` centralizes JSON reads and atomic local writes.
- `src/data` contains versioned catalog, settings, order, and user JSON files.
- `src/auth/session.ts` creates and validates signed session tokens.
- `public` contains the browser-facing HTML, CSS, JavaScript, and theme behavior.
- `public/uploads` contains product images served as static assets by Next.js.

The repository writes to temporary files and renames them to the target JSON file. On Vercel, reads use the bundled static data and writes return `ExternalPersistenceRequiredError`.

## Project Structure

```text
menck/
├── public/
│   ├── index.html
│   ├── app.js
│   ├── admin.html
│   ├── admin.js
│   ├── styles.css
│   ├── admin.css
│   ├── theme.js
│   └── uploads/
│       └── products/
├── src/
│   ├── app/
│   │   ├── api/[...path]/route.ts
│   │   ├── admin/[[...section]]/page.tsx
│   │   ├── page.tsx
│   │   └── static-page.tsx
│   ├── auth/session.ts
│   ├── data/
│   │   ├── catalog.json
│   │   ├── settings.json
│   │   ├── orders.json
│   │   └── users.json
│   ├── repositories/json.repository.ts
│   ├── services/
│   │   ├── auth.service.ts
│   │   ├── catalog.service.ts
│   │   ├── orders.service.ts
│   │   └── settings.service.ts
│   └── types/domain.ts
├── tests/workflows.test.ts
├── docs/
│   ├── arquitetura.md
│   └── vercel.md
├── .env.example
├── package.json
└── tsconfig.json
```

## Installation and Execution

### Prerequisites

- Node.js and npm.
- No database server is required.

### Clone and install

```bash
git clone https://github.com/leandroandradeti/menck.git
cd menck
npm install
```

### Configure the environment

Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

Configure the variables described below. The example credentials are for local development only.

### Run locally

```bash
npm run dev
```

The application is available at `http://localhost:3000` by default. The public storefront is `/`, and the dashboard is `/admin`.

### Other commands

```bash
npm run typecheck
npm test
npm run build
npm start
```

## Environment Variables

| Variable | Required | Description |
|---|---|---|
| `SESSION_SECRET` | Production | HMAC secret for session signatures. Use a random value with at least 32 characters. |
| `ADMIN_INITIAL_USERNAME` | Yes | Username for the single administrator account. |
| `ADMIN_INITIAL_PASSWORD` | Yes | Password for the single administrator account. |
| `ADMIN_INITIAL_NAME` | No | Display name; defaults to `Administradora`. |
| `PORT` | No | Local server port; defaults to the Next.js port. |

The administrator is validated directly from environment variables. There is no persisted user account or first-access setup flow.

## Data and Persistence

| File | Purpose | Vercel behavior |
|---|---|---|
| `src/data/catalog.json` | Categories, products, options, and images | Read from bundled static data |
| `src/data/settings.json` | WhatsApp number and default menu view | Read from bundled static data |
| `src/data/orders.json` | Orders and status history | Writes return `503` |
| `src/data/users.json` | Legacy/static file present in the repository | Not used by authentication |

Local writes are atomic at the file level. `process.env.VERCEL` disables writes and image uploads. The application does not use `localStorage` as shared persistence; browser storage is used only for cart and theme/view preferences.

## API

The catch-all route at `src/app/api/[...path]/route.ts` exposes the following endpoints:

| Method | Endpoint | Authentication | Description |
|---|---|---|---|
| `GET` | `/api/catalog` | No | Public catalog plus WhatsApp and menu-view settings |
| `POST` | `/api/auth/login` | No | Validate environment credentials and set the session cookie |
| `POST` | `/api/auth/logout` | No | Delete the session cookie |
| `GET` | `/api/auth/me` | Admin | Return the current administrator |
| `POST` | `/api/auth/activity` | Admin | Acknowledge administrative activity |
| `POST` | `/api/orders` | No | Create an idempotent order |
| `GET` | `/api/admin/orders` | Admin | List filtered orders |
| `PATCH` | `/api/admin/orders/:id/status` | Admin | Change order status and append history |
| `GET` | `/api/admin/reports` | Admin | Return sales and order reports |
| `GET` | `/api/admin/categories` | Admin | List categories |
| `POST` | `/api/admin/categories` | Admin | Create a category |
| `PUT` | `/api/admin/categories/:id` | Admin | Update a category |
| `DELETE` | `/api/admin/categories/:id` | Admin | Delete an unused category |
| `GET` | `/api/admin/products` | Admin | List products |
| `POST` | `/api/admin/products` | Admin | Create a product |
| `PUT` | `/api/admin/products/:id` | Admin | Update a product |
| `DELETE` | `/api/admin/products/:id` | Admin | Delete a product |
| `PUT` | `/api/admin/products/:id/options` | Admin | Replace product options |
| `POST` | `/api/admin/products/:id/images` | Admin | Upload and process a WebP image |
| `DELETE` | `/api/admin/images/:id` | Admin | Delete a product image |
| `GET` | `/api/admin/settings` | Admin | Read settings |
| `PUT` | `/api/admin/settings` | Admin | Update WhatsApp and default menu view |
| `GET` | `/api/admin/export` | Admin | Export catalog and settings |
| `POST` | `/api/admin/import` | Admin | Import categories and products |
| `GET` | `/uploads/*` | No | Serve a static uploaded asset |

Requests and responses use JSON except for image upload, which uses `multipart/form-data` with an `image` field. Zod validates request bodies and query parameters. Login attempts are limited to five failures per IP within a 15-minute window.

## Security

- Session tokens contain a user ID and expiration and are signed with HMAC-SHA256.
- The session cookie is HTTP-only, uses `SameSite=Lax`, and is marked `Secure` on HTTPS requests.
- Session duration is 15 minutes.
- Administrative routes require a valid session and an active administrator.
- Login failures are rate-limited by client IP.
- Request payloads are validated with Zod.
- Environment secrets are not committed to the repository.

The project has one administrator role and does not implement general-purpose RBAC or password hashing. Administrator credentials are read directly from environment variables.

## Testing

The test suite uses Node's built-in test runner through `tsx`.

```bash
npm test
```

The workflow tests cover public catalog loading, environment-backed login, session cookies, idempotent order creation, order status/report rules, and explicit Vercel write failures.

## Deployment

### Vercel

The project uses the standard Next.js preset and build command:

```bash
npm run build
```

Configure at least:

- `SESSION_SECRET`
- `ADMIN_INITIAL_USERNAME`
- `ADMIN_INITIAL_PASSWORD`
- `ADMIN_INITIAL_NAME` (optional)

Vercel can serve the public catalog and settings from the bundled JSON files. Any operation that writes catalog, settings, orders, or uploaded images returns `503` because serverless filesystem storage is not persistent.

Before enabling checkout or administrative writes in production, approve and integrate a permanent external storage solution. The repository does not currently include that integration.

## Known Limitation

The JSON repository is suitable for local development and read-only deployment, but it is not a shared production database. A production deployment that requires checkout, order management, catalog administration, or image uploads needs permanent external persistence.
