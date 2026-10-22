import { QueryRunner } from 'typeorm';
import { ITenantMigration } from './tenant-migration.interface';

export class AddGalleryTableMigration implements ITenantMigration {
  version = 4;
  name = 'AddGalleryTable';

  async up(queryRunner: QueryRunner, schemaName: string): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "${schemaName}"."gallery" (
        "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        "title" VARCHAR(180) NOT NULL,
        "description" TEXT,
        "image_url" TEXT NOT NULL,
        "media_id" UUID REFERENCES "${schemaName}"."media"("id") ON DELETE SET NULL,
        "category" VARCHAR(80),
        "tags" JSONB DEFAULT '[]'::jsonb,
        "display_order" INTEGER DEFAULT 0,
        "is_featured" BOOLEAN DEFAULT FALSE,
        "status" VARCHAR(30) DEFAULT 'ACTIVE',
        "created_at" TIMESTAMPTZ DEFAULT NOW(),
        "updated_at" TIMESTAMPTZ DEFAULT NOW(),
        "deleted_at" TIMESTAMPTZ
      )
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_gallery_category"
        ON "${schemaName}"."gallery" ("category")
        WHERE "deleted_at" IS NULL
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_gallery_status"
        ON "${schemaName}"."gallery" ("status")
        WHERE "deleted_at" IS NULL
    `);
  }

  async down(queryRunner: QueryRunner, schemaName: string): Promise<void> {
    await queryRunner.query(`DROP INDEX IF EXISTS "${schemaName}"."idx_gallery_status"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "${schemaName}"."idx_gallery_category"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "${schemaName}"."gallery"`);
  }
}
