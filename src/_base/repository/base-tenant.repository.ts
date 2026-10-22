import { BadRequestException } from '@nestjs/common';
import { DataSource, EntityManager, ObjectLiteral } from 'typeorm';
import { TenantContextService } from '../../_tenancy/tenant-context.service';
import { ResponseMessages } from '../../_common/enums/ResponseMessages.enum';
import { PaginatedResponseDto } from '../dto/paginated-response.dto';

/**
 * BaseTenantRepository executes all queries inside the active tenant's isolated PostgreSQL schema
 * using `SET LOCAL search_path TO "<schemaName>", public` within a short-lived transaction.
 * This shares a single PostgreSQL connection pool across hundreds of tenants safely.
 */
export abstract class BaseTenantRepository<T extends ObjectLiteral> {
  protected constructor(
    protected readonly dataSource: DataSource,
    protected readonly tenantContext: TenantContextService,
    protected readonly tableName: string,
  ) {}

  protected getActiveSchema(): string {
    const schema = this.tenantContext.getSchemaName();
    if (!schema) {
      throw new BadRequestException(ResponseMessages.TENANT_CONTEXT_MISSING);
    }
    if (!/^[a-z0-9_]+$/.test(schema)) {
      throw new BadRequestException(ResponseMessages.INVALID_TENANT_SCHEMA);
    }
    return schema;
  }

  /**
   * Runs any callback inside a transaction scoped to the current tenant's PostgreSQL schema.
   */
  async withTenantScope<R>(callback: (manager: EntityManager, schema: string) => Promise<R>): Promise<R> {
    const schema = this.getActiveSchema();
    return this.dataSource.transaction(async (manager) => {
      await manager.query(`SET LOCAL search_path TO "${schema}", public`);
      return callback(manager, schema);
    });
  }

  async findAll(whereClause = 'deleted_at IS NULL', params: any[] = []): Promise<T[]> {
    return this.withTenantScope(async (manager, schema) => {
      return manager.query(
        `SELECT * FROM "${schema}"."${this.tableName}" WHERE ${whereClause} ORDER BY created_at DESC`,
        params,
      );
    });
  }

  async findById(id: string): Promise<T | null> {
    return this.withTenantScope(async (manager, schema) => {
      const rows = await manager.query(
        `SELECT * FROM "${schema}"."${this.tableName}" WHERE id = $1 AND deleted_at IS NULL LIMIT 1`,
        [id],
      );
      return rows[0] ?? null;
    });
  }

  async insertRow(payload: Record<string, any>): Promise<T> {
    const keys = Object.keys(payload).filter((k) => payload[k] !== undefined);
    const columns = keys.map((k) => `"${k}"`).join(', ');
    const placeholders = keys.map((_, idx) => `$${idx + 1}`).join(', ');
    const values = keys.map((k) => payload[k]);

    return this.withTenantScope(async (manager, schema) => {
      const rows = await manager.query(
        `INSERT INTO "${schema}"."${this.tableName}" (${columns}) VALUES (${placeholders}) RETURNING *`,
        values,
      );
      return rows[0];
    });
  }

  async updateRow(id: string, payload: Record<string, any>): Promise<T | null> {
    const keys = Object.keys(payload).filter((k) => payload[k] !== undefined);
    if (keys.length === 0) {
      return this.findById(id);
    }
    const setClauses = keys.map((k, idx) => `"${k}" = $${idx + 1}`).join(', ');
    const values = [...keys.map((k) => payload[k]), id];

    return this.withTenantScope(async (manager, schema) => {
      const rows = await manager.query(
        `UPDATE "${schema}"."${this.tableName}" SET ${setClauses}, updated_at = NOW() WHERE id = $${values.length} AND deleted_at IS NULL RETURNING *`,
        values,
      );
      return rows[0] ?? null;
    });
  }

  async softDeleteRow(id: string): Promise<boolean> {
    return this.withTenantScope(async (manager, schema) => {
      const result = await manager.query(
        `UPDATE "${schema}"."${this.tableName}" SET deleted_at = NOW() WHERE id = $1 AND deleted_at IS NULL RETURNING id`,
        [id],
      );
      return result.length > 0;
    });
  }

  async countRows(whereClause = 'deleted_at IS NULL', params: any[] = []): Promise<number> {
    return this.withTenantScope(async (manager, schema) => {
      const result = await manager.query(
        `SELECT COUNT(*) AS total FROM "${schema}"."${this.tableName}" WHERE ${whereClause}`,
        params,
      );
      return parseInt(result[0]?.total ?? '0', 10);
    });
  }

  async findPaginated(
    page = 1,
    limit = 20,
    whereClause = 'deleted_at IS NULL',
    params: any[] = [],
    orderBy = 'created_at DESC',
  ): Promise<PaginatedResponseDto<T>> {
    const safePage = Math.max(1, page);
    const safeLimit = Math.min(100, Math.max(1, limit));
    const offset = (safePage - 1) * safeLimit;

    return this.withTenantScope(async (manager, schema) => {
      const countResult = await manager.query(
        `SELECT COUNT(*) AS total FROM "${schema}"."${this.tableName}" WHERE ${whereClause}`,
        params,
      );
      const total = parseInt(countResult[0]?.total ?? '0', 10);

      const items = await manager.query(
        `SELECT * FROM "${schema}"."${this.tableName}" WHERE ${whereClause} ORDER BY ${orderBy} LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
        [...params, safeLimit, offset],
      );

      return new PaginatedResponseDto<T>(items, total, safePage, safeLimit);
    });
  }
}
