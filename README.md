# Storefront Platform

A configurable storefront and administrative dashboard for independent shops. It provides a public catalog, cart and WhatsApp checkout handoff, order management, reports, and catalog administration.

## Overview

The application has two main interfaces:

- **Public storefront:** product browsing, category and text filters, list or card view, cart, and checkout handoff.
- **Administrative dashboard:** authentication, order management, reports, product and category management, settings, image upload, and catalog import and export.

## Features

- Product catalog with categories, search, options, and images.
- Configurable list or card catalog view and light or dark themes.
- Browser-persisted cart and theme preferences.
- Checkout message generation and WhatsApp handoff.
- Administrative authentication and session protection.
- Order filtering, status history, and reports.
- Product and category management.
- Product options and image upload.
- Catalog import and export.
- Configurable store branding, contact, currency, locale, and time zone.

## Architecture

```mermaid
flowchart TD
    Browser[Browser]
    Storefront[Public storefront]
    Dashboard[Administrative dashboard]
    API[Application API]
    Services[Application services]
    Repository[Data repository]
    Data[(JSON data)]
    Assets[(Static assets)]

    Browser --> Storefront
    Browser --> Dashboard
    Browser --> Assets
    Storefront --> API
    Dashboard --> API
    API --> Services
    Services --> Repository
    Repository --> Data
```

The application separates browser interfaces, API handling, business services, data access, configuration, and static assets so that store-specific branding and catalog data can be customized without duplicating application logic.

## Interface

![Interface da loja com catálogo de produtos](docs/images/storefront-interface.png)

A imagem de interface ilustra a apresentação do catálogo. O catálogo padrão é iniciado vazio até que produtos sejam cadastrados pela equipe responsável.

## Project Structure

```text
storefront/
├── public/       # Browser interfaces and static assets
├── src/
│   ├── app/      # Application pages and API routes
│   ├── auth/     # Authentication and session handling
│   ├── data/     # JSON configuration and data
│   ├── repositories/
│   ├── services/
│   └── types/
├── tests/        # Workflow tests
├── package.json
└── tsconfig.json
```

## Getting Started

### Requirements

- A supported JavaScript runtime.
- npm.

### Install and run

```bash
npm install
npm run dev
```

Review `.env.example` and configure the local values required by your store before starting the application. Keep sensitive configuration outside source control.

The development server prints the local address when it starts. Products and categories can be configured in `src/data/catalog.json` or managed through the administrative dashboard.

## Configure a Store

Store profile values are configured in `src/data/store-profile.json` and can be overridden with environment variables:

- `STORE_NAME`, `STORE_TAGLINE`, and `STORE_DESCRIPTION`
- `STORE_LOGO_PATH`, `STORE_PRIMARY_COLOR`, and `STORE_PRIMARY_DARK_COLOR`
- `STORE_PHONE`, `STORE_EMAIL`, `STORE_ADDRESS`, `STORE_WEBSITE_URL`, and `STORE_SOCIAL_URL`
- `STORE_WHATSAPP_NUMBER` for checkout contact
- `STORE_LOCALE`, `STORE_CURRENCY`, and `STORE_TIME_ZONE`

Products and categories are stored in `src/data/catalog.json`. Contact and menu preferences are stored in `src/data/settings.json`.

Configure the administrative account and session signing key outside source control. Do not put private values in the catalog or public store profile.

## Available Commands

```bash
npm run dev
npm run typecheck
npm test
npm run build
npm start
```

## Data and Persistence

The public checkout registers the order through the API and then builds a message in the browser to open a WhatsApp conversation. The cart and theme preferences are stored in the browser. If WhatsApp is not configured, the order remains registered but checkout reports that the store contact is incomplete.

Catalog, settings, and order records managed through the API use JSON files in `src/data`. Local writes use temporary files and atomic renames. Set `JSON_PERSISTENCE_READ_ONLY=true` when the filesystem must not be written; write operations then return an explicit error.

The repository does not include a shared database adapter. Environments with ephemeral filesystems need persistent storage before relying on saved order management, administrative changes, or uploaded images.

## Testing

The workflow tests cover catalog loading, store configuration, authentication, order creation and idempotency, status transitions, reports, and read-only persistence behavior.

Run the test suite with:

```bash
npm test
```

## Security

- Administrative routes require an authenticated session.
- Session tokens are signed and expire automatically.
- Request payloads are validated.
- Uploads are size-limited and restricted by image type.
- Dynamic browser content is escaped before rendering.
- Sensitive configuration must remain outside the repository.

## Known Limitation

JSON-file persistence is not a shared production database, so administrative changes and orders require permanent external storage in environments with ephemeral filesystems.
