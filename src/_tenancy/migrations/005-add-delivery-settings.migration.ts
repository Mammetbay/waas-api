import { QueryRunner } from 'typeorm';
import { ITenantMigration } from './tenant-migration.interface';

export class AddDeliverySettingsMigration implements ITenantMigration {
  version = 5;
  name = 'AddDeliverySettings';

  async up(queryRunner: QueryRunner, schemaName: string): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "${schemaName}"."storefront_settings"
      ADD COLUMN IF NOT EXISTS "online_ordering_enabled" BOOLEAN DEFAULT TRUE,
      ADD COLUMN IF NOT EXISTS "enabled_delivery_types" JSONB DEFAULT '["STANDARD_SHIPPING", "EXPRESS_COURIER", "STORE_PICKUP", "DIGITAL_DELIVERY"]'::jsonb;
    `);
  }

  async down(queryRunner: QueryRunner, schemaName: string): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "${schemaName}"."storefront_settings"
      DROP COLUMN IF EXISTS "enabled_delivery_types",
      DROP COLUMN IF EXISTS "online_ordering_enabled";
    `);
  }
}
