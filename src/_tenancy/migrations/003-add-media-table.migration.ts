import { QueryRunner } from 'typeorm';
import { ITenantMigration } from './tenant-migration.interface';

export class AddMediaTableMigration implements ITenantMigration {
  version = 3;
  name = 'AddMediaTable';

  async up(queryRunner: QueryRunner, schemaName: string): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "${schemaName}"."media" (
        "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        "file_key" TEXT NOT NULL,
        "original_name" VARCHAR(255) NOT NULL,
        "mime_type" VARCHAR(100) NOT NULL,
        "size" INTEGER NOT NULL,
        "entity_type" VARCHAR(60),
        "entity_id" UUID,
        "created_at" TIMESTAMPTZ DEFAULT NOW(),
        "updated_at" TIMESTAMPTZ DEFAULT NOW(),
        "deleted_at" TIMESTAMPTZ
      )
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_media_entity"
        ON "${schemaName}"."media" ("entity_type", "entity_id")
        WHERE "deleted_at" IS NULL
    `);
  }

  async down(queryRunner: QueryRunner, schemaName: string): Promise<void> {
    await queryRunner.query(`
      DROP INDEX IF EXISTS "${schemaName}"."idx_media_entity"
    `);

    await queryRunner.query(`
      DROP TABLE IF EXISTS "${schemaName}"."media"
    `);
  }
}
