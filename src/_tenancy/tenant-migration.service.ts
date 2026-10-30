import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { TENANT_MIGRATIONS } from './migrations';

/**
 * Manages versioned tenant schema migrations.
 * - New tenants: runs ALL migrations from v1 → latest.
 * - Existing tenants: on bootstrap, applies only pending migrations.
 * - Each tenant's progress tracked via public.tenants.schema_version.
 */
@Injectable()
export class TenantMigrationService implements OnApplicationBootstrap {
  private readonly logger = new Logger(TenantMigrationService.name);

  constructor(private readonly dataSource: DataSource) {}

  /**
   * On app startup, ensure public schema columns exist and auto-migrate all active tenants.
   */
  async onApplicationBootstrap(): Promise<void> {
    try {
      await this.dataSource.query(
        `ALTER TABLE public.tenants ADD COLUMN IF NOT EXISTS custom_domain VARCHAR(150)`,
      );
      await this.dataSource.query(
        `CREATE UNIQUE INDEX IF NOT EXISTS idx_tenants_custom_domain ON public.tenants (custom_domain) WHERE custom_domain IS NOT NULL AND deleted_at IS NULL`,
      );
      await this.dataSource.query(
        `ALTER TABLE public.users ADD COLUMN IF NOT EXISTS refresh_token_hash VARCHAR NULL`,
      );
      await this.migrateAllTenants();
    } catch (error) {
      this.logger.error('Failed to auto-migrate tenants on bootstrap', error);
    }
  }

  /**
   * Returns the latest migration version number.
   */
  getLatestVersion(): number {
    if (TENANT_MIGRATIONS.length === 0) return 0;
    return TENANT_MIGRATIONS[TENANT_MIGRATIONS.length - 1].version;
  }

  /**
   * Provision a brand-new tenant: create schema, run ALL migrations, seed storefront.
   */
  async provisionTenantSchema(schemaName: string, storeTitle: string): Promise<void> {
    if (!/^[a-z0-9_]+$/.test(schemaName)) {
      throw new Error(`Invalid schema name: ${schemaName}`);
    }

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // 1. Create the isolated schema
      await queryRunner.query(`CREATE SCHEMA IF NOT EXISTS "${schemaName}"`);

      // 2. Run ALL migrations sequentially
      for (const migration of TENANT_MIGRATIONS) {
        this.logger.log(`[${schemaName}] Running migration v${migration.version}: ${migration.name}`);
        await migration.up(queryRunner, schemaName);
      }

      // 3. Seed initial storefront settings row
      await queryRunner.query(
        `INSERT INTO "${schemaName}"."storefront_settings" ("store_title") VALUES ($1)`,
        [storeTitle],
      );

      await queryRunner.commitTransaction();
      this.logger.log(`Provisioned tenant schema: ${schemaName} (v${this.getLatestVersion()})`);
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  /**
   * Iterate all active tenants and apply any pending migrations.
   */
  async migrateAllTenants(): Promise<{ migrated: number; skipped: number; failed: number }> {
    const latestVersion = this.getLatestVersion();
    const result = { migrated: 0, skipped: 0, failed: 0 };

    const tenants = await this.dataSource.query(
      `SELECT id, subdomain, schema_name, schema_version FROM public.tenants WHERE status = 'ACTIVE' AND deleted_at IS NULL`,
    );

    for (const tenant of tenants) {
      const currentVersion: number = tenant.schema_version ?? 0;
      if (currentVersion >= latestVersion) {
        result.skipped++;
        continue;
      }

      try {
        await this.migrateTenant(tenant.schema_name, tenant.id, currentVersion);
        result.migrated++;
      } catch (error: any) {
        this.logger.error(`Failed to migrate tenant ${tenant.subdomain}: ${error?.message || error}`);
        result.failed++;
      }
    }

    this.logger.log(
      `Tenant migration complete: ${result.migrated} migrated, ${result.skipped} up-to-date, ${result.failed} failed`,
    );
    return result;
  }

  /**
   * Apply pending migrations to a single tenant.
   */
  private async migrateTenant(schemaName: string, tenantId: string, currentVersion: number): Promise<void> {
    const pendingMigrations = TENANT_MIGRATIONS.filter((m) => m.version > currentVersion);
    if (pendingMigrations.length === 0) return;

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      for (const migration of pendingMigrations) {
        this.logger.log(`[${schemaName}] Applying v${migration.version}: ${migration.name}`);
        await migration.up(queryRunner, schemaName);
      }

      // Update schema_version in public.tenants
      const finalVersion = pendingMigrations[pendingMigrations.length - 1].version;
      await queryRunner.query(
        `UPDATE public.tenants SET schema_version = $1 WHERE id = $2`,
        [finalVersion, tenantId],
      );

      await queryRunner.commitTransaction();
      this.logger.log(`[${schemaName}] Migrated to v${finalVersion}`);
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }
}
