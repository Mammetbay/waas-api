# AGENTS.md

## 1. Project Overview & Business Model
- **Concept:** Managed Website-as-a-Service (WaaS) and digital identity platform for small businesses on a monthly subscription model.
- **Subdomain Routing:** Central root domain (e.g., `store.com`). Each client receives a dedicated subdomain (e.g., `m-mobile.store.com` for a phone store, `artist.store.com` for a painter, or a salon landing page).
- **Business Types Supported:**
  - **E-Commerce Stores:** Product catalog, stock, variants, discounts, and online order intake.
  - **Artists / Custom Quote Businesses:** Portfolio/gallery presentation and custom price quote requests (`quotes` module) based on customer specifications (e.g., artwork dimensions).
  - **Service / Promotional Businesses:** Lightweight landing pages and storefront branding.
- **Frontend Strategy:** Separate frontend per business tier connected to the single central backend API—**Next.js** for full online stores, and **React** or pure **HTML/CSS** for simple promotional/landing sites.

## 2. Core Tech Stack
- **Runtime & Framework:** Node.js, **NestJS v11** with **Fastify** adapter (`@nestjs/platform-fastify`), TypeScript.
- **Database & ORM:** **PostgreSQL** with **TypeORM** (`0.3.x`, OOP repository/entity pattern).
- **Media Storage:** Self-hosted **MinIO** (S3-compatible object storage) on the same server. Single bucket (`platform-media`) with tenant-prefixed keys (`tenant_<subdomain>/products/`, `tenant_<subdomain>/storefront/`).
- **Package Manager:** `pnpm`.
- **Target Infrastructure:** Single centralized backend server (8–16 GB RAM) serving all tenants via a single PostgreSQL connection pool.

## 3. Database Architecture (`Schema-per-Tenant`)
- **Strict Tenant Isolation:** Tenant business data never shares tables. Every tenant has its own isolated PostgreSQL schema (`tenant_<subdomain>`).
- **Central `public` Schema:** Stores only platform-level tables:
  - `public.tenants`: Subdomain, `schema_name`, `business_type`, `active_modules` (JSONB array), subscription `status`, `schema_version` (INTEGER — tracks which tenant migrations have been applied).
  - `public.users`: Super-Admins and Tenant-Admins.
- **Tenant Schema Provisioning:** When a new tenant is created via `POST /api/v1/tenants`, `TenantMigrationService` executes `CREATE SCHEMA IF NOT EXISTS "tenant_<slug>"` and runs all versioned migrations to provision isolated tenant tables (`customers`, `storefront_settings`, `categories`, `products`, `discounts`, `orders`, `order_items`, `quotes`, `media`, `locations`, `menus`, `menu_products`, `product_locations`).
- **Dynamic Schema Switching:**
  1. `TenantMiddleware` extracts the tenant identifier from the `Host` subdomain or `x-tenant-id` header and caches tenant metadata in memory.
  2. `TenantContextService` stores the active tenant context (`tenantId`, `subdomain`, `schemaName`, `activeModules`) per request using Node.js `AsyncLocalStorage` (avoiding `Scope.REQUEST` DI overhead).
  3. `BaseTenantRepository<T>` wraps queries in a short-lived transaction executing `SET LOCAL search_path TO "<schemaName>", public` on the shared TypeORM `DataSource`.
- **Versioned Tenant Migration Strategy:**
  - Each tenant schema change (new table, new column, index, etc.) is a numbered migration file implementing `ITenantMigration` (`version`, `name`, `up()`, `down()`).
  - Migrations live in `src/_tenancy/migrations/` and are registered in an ordered array.
  - `TenantMigrationService` compares each tenant's `schema_version` against the latest migration version and applies only pending migrations.
  - **New tenant creation:** Runs ALL migrations from version 1 → latest, sets `schema_version` to latest.
  - **Existing tenants:** On application bootstrap (`onApplicationBootstrap`) and via admin endpoint `POST /api/v1/admin/migrate-tenants`, all active tenants are iterated and pending migrations are applied.

## 4. Directory Structure & Coding Conventions
Strictly follow the OOP conventions from `Mammetbay/NestJS-Starter-Kit`:

```text
src/
├── main.ts                                 # Fastify bootstrap, helmet, compress, CORS, ValidationPipe, Swagger
├── app.module.ts                           # Root module & TenantMiddleware configuration
├── _base/
│   ├── entity/base.entity.ts               # Abstract BaseEntity (id UUID, createdAt, updatedAt, deletedAt)
│   ├── repository/base-tenant.repository.ts# Abstract OOP repository executing queries in active tenant schema
│   └── response/base.response.ts           # Standardized API response wrapper (BaseResponse.ok / BaseResponse.fail)
├── _common/
│   ├── decorators/                         # @CurrentTenant, @RequireModule, @Roles, @IsAfterDate
│   ├── enums/                              # AppModules, BusinessType, ResponseMessages, ValidationMessages, Status, UserRoles
│   ├── exceptions/http.exception.filter.ts # Fastify-compatible global exception filter returning BaseResponse
│   ├── guard/                              # TenantGuard, ModuleAccessGuard, RolesGuard
│   └── interfaces/                         # ITenantContext, IJwtPayload, ITokens
├── _tenancy/
│   ├── tenancy.module.ts                   # @Global() module exporting tenancy services
│   ├── tenant-context.service.ts           # AsyncLocalStorage store for active tenant
│   ├── tenant.middleware.ts                # Subdomain / x-tenant-id resolution & caching
│   ├── tenant-migration.service.ts         # Versioned DDL schema & table provisioning per tenant
│   └── migrations/                         # Versioned tenant schema migrations
│       ├── tenant-migration.interface.ts   # ITenantMigration contract (version, name, up, down)
│       ├── index.ts                        # Ordered migration registry array
│       ├── 001-initial-schema.migration.ts # Base tenant tables
│       └── ...                             # Subsequent migrations (002-xxx, 003-xxx, etc.)
├── tenants/                                # PUBLIC schema: Tenant onboarding & module toggling
├── auth/                                   # PUBLIC schema: JWT login & registration
├── users/                                  # PUBLIC schema: Admin & staff management
├── customers/                              # TENANT schema: End customers (phone-primary, orders FK)
├── storefront-settings/                    # TENANT schema: Theme colors, logo, WhatsApp, SEO meta
├── category/                               # TENANT schema: Catalog categories
├── products/                               # TENANT schema: Items with JSONB `attributes` & `is_quote_only` flag
├── orders/                                 # TENANT schema: Customer orders (requires ORDERS module)
├── order-items/                            # TENANT schema: Order line items (requires ORDERS module)
├── quotes/                                 # TENANT schema: Custom pricing/artwork quote requests (requires QUOTES module)
├── discounts/                              # TENANT schema: Coupon/campaign discounts (requires DISCOUNTS module)
├── media/                                  # TENANT schema: File metadata + MinIO upload/presigned-URL operations
├── locations/                              # TENANT schema: Store branches (requires LOCATIONS module)
├── menus/                                  # TENANT schema: Menus/collections (requires MENUS module)
├── menu-products/                          # TENANT schema: Menu item relations
├── product-locations/                      # TENANT schema: Branch-level inventory
└── tasks/                                  # Cron jobs iterating across active tenant schemas
```

## 5. Rules for AI Agents Writing Code in This Repository
1. **Maintain Module Folder Layout:** Every feature module must keep `dto/requests/` (`create-*-request.dto.ts`, `update-*-request.dto.ts`), `dto/responses/` (`*-response.dto.ts`), `*.controller.ts`, `*.service.ts`, `*.entity.ts`, and `*.module.ts`.
2. **Never Use Standard `@InjectRepository` for Tenant Entities:** Tenant-scoped services must extend `BaseTenantRepository<T>` (or use `withTenantScope`) so queries always run inside the active tenant's PostgreSQL schema.
3. **Always Return `BaseResponse`:** All controller endpoints must return `BaseResponse.ok(data, ResponseMessages.*)` and throw standard NestJS HTTP exceptions using `ResponseMessages` / `ValidationMessages` enums.
4. **Enforce Module Guards:** Every tenant-scoped controller must apply `@UseGuards(TenantGuard, ModuleAccessGuard)` and `@RequireModule(AppModulesEnum.<MODULE>)`.
5. **Keep Fastify Compatibility:** Never import Express-specific types or middleware (`req.res`, `res.status().json()`). Always use `FastifyRequest` and `FastifyReply` (`reply.status().send()`).
6. **Flexible Product Attributes:** Do not create separate product tables for different business verticals; store vertical-specific fields (e.g., phone IMEI/storage vs. painting dimensions/medium) inside `products.attributes` (`JSONB`).
7. **Media via MinIO Only:** All file uploads must go through `MediaService` which stores objects in MinIO under `tenant_<subdomain>/` prefix. The `media` table in the tenant schema tracks file metadata (`file_key`, `mime_type`, `size`, `entity_type`, `entity_id`). Never store files on local disk or binary data in PostgreSQL.
8. **Customer Identity by Phone:** The `customers` table in each tenant schema uses `phone` as the primary business identifier. Orders link to `customers.id` via FK. On first order, upsert the customer record by phone number.
