# MENCK

<div align="center">

**Leandro Andrade**

</div>

![MENCK storefront preview](docs/portfolio-screenshot.png)

MENCK is a web application for a public food catalog and an administrative dashboard. It supports product browsing, cart and checkout, order management, catalog administration, reports, and configurable customer contact.

## Overview

The project provides two main experiences:

- **Public storefront:** catalog browsing, category and text filters, list or card view, cart, checkout, and customer contact.
- **Administrative dashboard:** login, order status changes, reports, product and category management, settings, image upload, and catalog import/export.

## Features

- Public catalog with category filters and text search.
- Configurable list or card menu view.
- Browser-persisted cart and theme preferences.
- Checkout message generation and customer contact handoff.
- Administrative authentication and session protection.
- Order filtering, status history, and reports.
- Product and category management.
- Product options and image upload.
- Catalog export and import.
- Configurable customer contact and default menu view.

## General Architecture

```mermaid
flowchart TD
    Browser[Browser]
    Storefront[Public interface]
    Dashboard[Administrative interface]
    API[Application API]
    Services[Application services]
    Repository[Data repository]
    Data[(JSON data)]
    Assets[(Static images)]

    Browser --> Storefront
    Browser --> Dashboard
    Browser --> Assets
    Storefront --> API
    Dashboard --> API
    API --> Services
    Services --> Repository
    Repository --> Data
```

The application separates browser interfaces, API handling, business services, data access, and static assets. The current implementation uses versioned JSON files for catalog, settings, and order data.

## Project Structure

```text
menck/
├── public/       # Browser interfaces and static assets
├── src/
│   ├── app/      # Application pages and API
│   ├── auth/     # Authentication and session handling
│   ├── data/     # Versioned JSON data
│   ├── repositories/
│   ├── services/
│   └── types/
├── tests/        # Workflow tests
├── docs/         # Project documentation
├── package.json
└── tsconfig.json
```

## Getting Started

### Prerequisites

- A supported JavaScript runtime.
- A package manager compatible with the project manifest.

### Install

```bash
npm install
```

### Configure

Review `.env.example` and configure the required local values before starting the application. Keep sensitive configuration outside the repository.

### Run

```bash
npm run dev
```

The application is available locally at the address printed by the development server.

## Available Commands

```bash
npm run dev
npm run typecheck
npm test
npm run build
npm start
```

## Data and Persistence

The project currently uses JSON files instead of a database:

- Catalog data contains categories, products, options, and images.
- Settings data contains customer contact and menu preferences.
- Existing order data contains orders and status history.
- Local writes use temporary files and atomic rename operations.

The storefront builds the checkout message in the browser and opens a WhatsApp conversation; it does not create a saved order record. Browser storage is used only for non-shared preferences and cart state, not as shared persistence. Other local JSON writes require persistent storage when deployed to an environment with an ephemeral filesystem.

## Testing

The test suite covers:

- Public catalog loading.
- Administrative authentication and session behavior.
- Idempotent order creation.
- Order status and report rules.
- Explicit unavailable-persistence behavior.

Run:

```bash
npm test
```

## Security

- Administrative routes require an authenticated session.
- Session values are signed and expire automatically.
- Request payloads are validated.
- Uploads are size-limited and restricted by image type.
- Dynamic browser content is escaped before rendering.
- Sensitive configuration must remain outside the repository.

## Known Limitation

The WhatsApp checkout sends a message but does not save a corresponding order in the administrative dashboard. JSON-file persistence is not a shared production database, so administrative changes require permanent external storage in deployed environments.
