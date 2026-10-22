import { QueryRunner } from 'typeorm';
import { ITenantMigration } from './tenant-migration.interface';

export class InitialSchemaMigration implements ITenantMigration {
  version = 1;
  name = 'InitialSchema';

  async up(queryRunner: QueryRunner, schemaName: string): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "${schemaName}"."storefront_settings" (
        "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        "store_title" VARCHAR(150) NOT NULL,
        "tagline" VARCHAR(255),
        "primary_color" VARCHAR(20) DEFAULT '#0F172A',
        "accent_color" VARCHAR(20) DEFAULT '#2563EB',
        "logo_url" TEXT,
        "whatsapp_number" VARCHAR(30),
        "instagram_handle" VARCHAR(100),
        "custom_meta" JSONB DEFAULT '{}'::jsonb,
        "created_at" TIMESTAMPTZ DEFAULT NOW(),
        "updated_at" TIMESTAMPTZ DEFAULT NOW(),
        "deleted_at" TIMESTAMPTZ
      )
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "${schemaName}"."categories" (
        "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        "name" VARCHAR(120) NOT NULL,
        "slug" VARCHAR(140) NOT NULL,
        "description" TEXT,
        "status" VARCHAR(30) DEFAULT 'ACTIVE',
        "created_at" TIMESTAMPTZ DEFAULT NOW(),
        "updated_at" TIMESTAMPTZ DEFAULT NOW(),
        "deleted_at" TIMESTAMPTZ
      )
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "${schemaName}"."products" (
        "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        "category_id" UUID REFERENCES "${schemaName}"."categories"("id") ON DELETE SET NULL,
        "name" VARCHAR(180) NOT NULL,
        "slug" VARCHAR(200) NOT NULL,
        "description" TEXT,
        "price" NUMERIC(12, 2) NOT NULL DEFAULT 0,
        "stock" INTEGER NOT NULL DEFAULT 0,
        "image_urls" JSONB DEFAULT '[]'::jsonb,
        "attributes" JSONB DEFAULT '{}'::jsonb,
        "is_quote_only" BOOLEAN DEFAULT FALSE,
        "status" VARCHAR(30) DEFAULT 'ACTIVE',
        "created_at" TIMESTAMPTZ DEFAULT NOW(),
        "updated_at" TIMESTAMPTZ DEFAULT NOW(),
        "deleted_at" TIMESTAMPTZ
      )
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "${schemaName}"."discounts" (
        "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        "code" VARCHAR(50) NOT NULL,
        "discount_type" VARCHAR(30) NOT NULL,
        "value" NUMERIC(10, 2) NOT NULL,
        "start_date" TIMESTAMPTZ NOT NULL,
        "end_date" TIMESTAMPTZ NOT NULL,
        "status" VARCHAR(30) DEFAULT 'ACTIVE',
        "created_at" TIMESTAMPTZ DEFAULT NOW(),
        "updated_at" TIMESTAMPTZ DEFAULT NOW(),
        "deleted_at" TIMESTAMPTZ
      )
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "${schemaName}"."orders" (
        "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        "customer_name" VARCHAR(120) NOT NULL,
        "customer_phone" VARCHAR(40) NOT NULL,
        "customer_email" VARCHAR(150),
        "shipping_address" TEXT NOT NULL,
        "delivery_type" VARCHAR(40) DEFAULT 'STANDARD_SHIPPING',
        "total_amount" NUMERIC(12, 2) NOT NULL DEFAULT 0,
        "notes" TEXT,
        "status" VARCHAR(30) DEFAULT 'PENDING',
        "created_at" TIMESTAMPTZ DEFAULT NOW(),
        "updated_at" TIMESTAMPTZ DEFAULT NOW(),
        "deleted_at" TIMESTAMPTZ
      )
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "${schemaName}"."order_items" (
        "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        "order_id" UUID NOT NULL REFERENCES "${schemaName}"."orders"("id") ON DELETE CASCADE,
        "product_id" UUID REFERENCES "${schemaName}"."products"("id") ON DELETE SET NULL,
        "product_name" VARCHAR(180) NOT NULL,
        "quantity" INTEGER NOT NULL DEFAULT 1,
        "unit_price" NUMERIC(12, 2) NOT NULL DEFAULT 0,
        "created_at" TIMESTAMPTZ DEFAULT NOW(),
        "updated_at" TIMESTAMPTZ DEFAULT NOW(),
        "deleted_at" TIMESTAMPTZ
      )
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "${schemaName}"."quotes" (
        "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        "product_id" UUID REFERENCES "${schemaName}"."products"("id") ON DELETE SET NULL,
        "customer_name" VARCHAR(120) NOT NULL,
        "customer_email" VARCHAR(150) NOT NULL,
        "customer_phone" VARCHAR(40),
        "requested_dimensions" VARCHAR(120),
        "custom_notes" TEXT NOT NULL,
        "offered_price" NUMERIC(12, 2),
        "admin_reply" TEXT,
        "status" VARCHAR(30) DEFAULT 'PENDING',
        "created_at" TIMESTAMPTZ DEFAULT NOW(),
        "updated_at" TIMESTAMPTZ DEFAULT NOW(),
        "deleted_at" TIMESTAMPTZ
      )
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "${schemaName}"."locations" (
        "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        "name" VARCHAR(120) NOT NULL,
        "location_type" VARCHAR(40) DEFAULT 'BRANCH',
        "address" TEXT,
        "phone" VARCHAR(40),
        "status" VARCHAR(30) DEFAULT 'ACTIVE',
        "created_at" TIMESTAMPTZ DEFAULT NOW(),
        "updated_at" TIMESTAMPTZ DEFAULT NOW(),
        "deleted_at" TIMESTAMPTZ
      )
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "${schemaName}"."menus" (
        "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        "title" VARCHAR(120) NOT NULL,
        "description" TEXT,
        "status" VARCHAR(30) DEFAULT 'ACTIVE',
        "created_at" TIMESTAMPTZ DEFAULT NOW(),
        "updated_at" TIMESTAMPTZ DEFAULT NOW(),
        "deleted_at" TIMESTAMPTZ
      )
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "${schemaName}"."menu_products" (
        "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        "menu_id" UUID NOT NULL REFERENCES "${schemaName}"."menus"("id") ON DELETE CASCADE,
        "product_id" UUID NOT NULL REFERENCES "${schemaName}"."products"("id") ON DELETE CASCADE,
        "display_order" INTEGER DEFAULT 0,
        "created_at" TIMESTAMPTZ DEFAULT NOW(),
        "updated_at" TIMESTAMPTZ DEFAULT NOW(),
        "deleted_at" TIMESTAMPTZ
      )
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "${schemaName}"."product_locations" (
        "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        "product_id" UUID NOT NULL REFERENCES "${schemaName}"."products"("id") ON DELETE CASCADE,
        "location_id" UUID NOT NULL REFERENCES "${schemaName}"."locations"("id") ON DELETE CASCADE,
        "stock_quantity" INTEGER NOT NULL DEFAULT 0,
        "created_at" TIMESTAMPTZ DEFAULT NOW(),
        "updated_at" TIMESTAMPTZ DEFAULT NOW(),
        "deleted_at" TIMESTAMPTZ
      )
    `);
  }

  async down(queryRunner: QueryRunner, schemaName: string): Promise<void> {
    // Drop in reverse order to respect FK dependencies
    await queryRunner.query(`DROP TABLE IF EXISTS "${schemaName}"."product_locations"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "${schemaName}"."menu_products"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "${schemaName}"."menus"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "${schemaName}"."locations"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "${schemaName}"."quotes"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "${schemaName}"."order_items"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "${schemaName}"."orders"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "${schemaName}"."discounts"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "${schemaName}"."products"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "${schemaName}"."categories"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "${schemaName}"."storefront_settings"`);
  }
}
