# Storefront Platform

A configurable storefront and administrative dashboard for independent shops. It provides a public catalog, cart and checkout flow, order management, reports, and catalog administration.

## Features

- Product catalog with categories, search, options, and images.
- Card and list layouts with light and dark themes.
- Cart and WhatsApp checkout handoff.
- Administrative authentication and session protection.
- Order status history, search, and reports.
- Product and category management.
- Catalog import and export.
- Per-store branding, contact, currency, locale, and time-zone configuration.

## Architecture

```text
Public catalog → API routes → services → JSON repository
Public checkout → WhatsApp handoff
Admin interface → API routes → services → JSON repository
                               ↘ store profile configuration
```

The storefront, dashboard, API, business services, configuration, and data access are separated so store-specific presentation and catalog data can be changed without duplicating application logic.

## Configure a store

Copy `.env.example` to `.env` for local development, then set the values for the store:

- `STORE_NAME`, `STORE_TAGLINE`, and `STORE_DESCRIPTION`
- `STORE_LOGO_PATH`, `STORE_PRIMARY_COLOR`, and `STORE_PRIMARY_DARK_COLOR`
- `STORE_PHONE`, `STORE_EMAIL`, `STORE_ADDRESS`, `STORE_WEBSITE_URL`, and `STORE_SOCIAL_URL`
- `STORE_WHATSAPP_NUMBER` for the checkout contact
- `STORE_LOCALE`, `STORE_CURRENCY`, and `STORE_TIME_ZONE`

These environment values override the defaults in `src/data/store-profile.json`. Store products and categories are managed in `src/data/catalog.json` or through the administrative dashboard. Contact and menu preferences are in `src/data/settings.json`.

Configure the administrative account and session signing key outside source control. Keep private values out of the catalog and public store profile.

## Getting started

Requirements: a supported JavaScript runtime and npm.

```bash
npm install
npm run dev
```

Use the address printed by the development server. Add categories and products from the administrative dashboard.

## Commands

```bash
npm run dev
npm run typecheck
npm test
npm run build
npm start
```

## Data and persistence

The public checkout sends the cart details to the store through WhatsApp and does not create a server-side order record. Catalog, settings, and order records managed through the API use JSON files in `src/data`. Local writes use temporary files and atomic renames. Set `JSON_PERSISTENCE_READ_ONLY=true` when the deployment's filesystem must not be written; write operations then return an explicit error.

The repository does not include a shared database adapter. Environments with ephemeral filesystems need persistent storage before relying on persisted order management, administration, or image uploads.

## Testing

The workflow tests cover catalog loading, store configuration, authentication, order creation and idempotency, status transitions, reports, and read-only persistence behavior.
