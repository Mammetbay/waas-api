import { Injectable, NestMiddleware, NotFoundException } from '@nestjs/common';
import { FastifyRequest, FastifyReply } from 'fastify';
import { DataSource } from 'typeorm';
import { TenantContextService } from './tenant-context.service';
import { ITenantContext } from '../_common/interfaces/tenant-context.interface';
import { ResponseMessages } from '../_common/enums/ResponseMessages.enum';
import { Status } from '../_common/enums/Status.enum';

@Injectable()
export class TenantMiddleware implements NestMiddleware {
  private readonly cache = new Map<string, { data: ITenantContext; expiresAt: number }>();
  private readonly TTL_MS = 60_000; // 60 seconds in-memory cache

  constructor(
    private readonly dataSource: DataSource,
    private readonly tenantContext: TenantContextService,
  ) {}

  async use(req: FastifyRequest['raw'] & { headers: Record<string, any>; tenantContext?: ITenantContext }, res: FastifyReply['raw'], next: (err?: any) => void) {
    try {
      const headerTenant = req.headers['x-tenant-id'] as string | undefined;
      const hostHeader = (req.headers['host'] as string | undefined) ?? '';
      const subdomain = this.extractSubdomain(headerTenant, hostHeader);

      if (!subdomain) {
        return next();
      }

      const tenant = await this.resolveTenant(subdomain);
      if (!tenant) {
        return next(new NotFoundException(ResponseMessages.TENANT_NOT_FOUND));
      }

      (req as any).tenantContext = tenant;
      if ((req as any).raw) {
        (req as any).raw.tenantContext = tenant;
      }
      this.tenantContext.setTenant(tenant);
      this.tenantContext.runWithTenant(tenant, () => next());
    } catch (err) {
      next(err);
    }
  }

  private extractSubdomain(headerTenant?: string, hostHeader?: string): string | null {
    if (headerTenant && headerTenant.trim().length > 0) {
      return headerTenant.trim().toLowerCase();
    }
    if (!hostHeader) return null;
    const cleanHost = hostHeader.split(':')[0].toLowerCase();
    const parts = cleanHost.split('.');
    // e.g. m-mobile.store.com -> parts[0] = 'm-mobile'
    if (parts.length >= 3 && parts[0] !== 'www' && parts[0] !== 'api') {
      return parts[0];
    }
    return null;
  }

  private async resolveTenant(subdomain: string): Promise<ITenantContext | null> {
    const now = Date.now();
    const cached = this.cache.get(subdomain);
    if (cached && cached.expiresAt > now) {
      return cached.data;
    }

    const rows = await this.dataSource.query(
      `SELECT id, subdomain, schema_name, business_type, active_modules, status
       FROM public.tenants
       WHERE subdomain = $1 AND deleted_at IS NULL
       LIMIT 1`,
      [subdomain],
    );

    if (!rows.length || rows[0].status !== Status.ACTIVE) {
      return null;
    }

    const row = rows[0];
    const context: ITenantContext = {
      tenantId: row.id,
      subdomain: row.subdomain,
      schemaName: row.schema_name,
      businessType: row.business_type,
      activeModules: row.active_modules ?? [],
    };

    this.cache.set(subdomain, { data: context, expiresAt: now + this.TTL_MS });
    return context;
  }
}
