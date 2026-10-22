import { QueryRunner } from 'typeorm';
import { ITenantMigration } from './tenant-migration.interface';

export class AddCustomersTableMigration implements ITenantMigration {
  version = 2;
  name = 'AddCustomersTable';

  async up(queryRunner: QueryRunner, schemaName: string): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "${schemaName}"."customers" (
        "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        "full_name" VARCHAR(120) NOT NULL,
        "phone" VARCHAR(40) NOT NULL,
        "email" VARCHAR(150),
        "address" TEXT,
        "metadata" JSONB DEFAULT '{}'::jsonb,
        "created_at" TIMESTAMPTZ DEFAULT NOW(),
        "updated_at" TIMESTAMPTZ DEFAULT NOW(),
        "deleted_at" TIMESTAMPTZ
      )
    `);

    await queryRunner.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS "idx_customers_phone"
        ON "${schemaName}"."customers" ("phone")
        WHERE "deleted_at" IS NULL
    `);

    await queryRunner.query(`
      ALTER TABLE "${schemaName}"."orders"
        ADD COLUMN IF NOT EXISTS "customer_id" UUID
        REFERENCES "${schemaName}"."customers"("id") ON DELETE SET NULL
    `);
  }

  async down(queryRunner: QueryRunner, schemaName: string): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "${schemaName}"."orders"
        DROP COLUMN IF EXISTS "customer_id"
    `);

    await queryRunner.query(`
      DROP INDEX IF EXISTS "${schemaName}"."idx_customers_phone"
    `);

    await queryRunner.query(`
      DROP TABLE IF EXISTS "${schemaName}"."customers"
    `);
  }
}
