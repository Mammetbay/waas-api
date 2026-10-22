import { QueryRunner } from 'typeorm';

export interface ITenantMigration {
  /** Monotonically increasing version number (1, 2, 3, ...) */
  version: number;
  /** Human-readable migration name */
  name: string;
  /** Apply the migration to the given tenant schema */
  up(queryRunner: QueryRunner, schemaName: string): Promise<void>;
  /** Revert the migration from the given tenant schema */
  down(queryRunner: QueryRunner, schemaName: string): Promise<void>;
}
