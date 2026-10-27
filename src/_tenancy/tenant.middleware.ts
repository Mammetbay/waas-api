import { Injectable, NestMiddleware, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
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
  private readonly rootDomain: string;

  constructor(
    private readonly dataSource: DataSource,
    private readonly tenantContext: TenantContextService,
    private readonly configService: ConfigService,
  ) {
    this.rootDomain = (this.configService.get<string>('ROOT_DOMAIN') || 'store.com').toLowerCase();
  }

  async use(
    req: FastifyRequest['raw'] & { headers: Record<string, any>; tenantContext?: ITenantContext },
    res: FastifyReply['raw'],
    next: (err?: any) => void,
  ) {
    try {
      const headerTenant = req.headers['x-tenant-id'] as string | undefined;
      const headerCustomDomain = req.headers['x-custom-domain'] as string | undefined;
      const hostHeader = (req.headers['host'] as string | undefined) ?? '';

      const identifier = this.extractTenantIdentifier(headerTenant, headerCustomDomain, hostHeader);

      if (!identifier) {
        return next();
      }

      const tenant = await this.resolveTenant(identifier);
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

  private extractTenantIdentifier(
    headerTenant?: string,
    headerCustomDomain?: string,
    hostHeader?: string,
  ): { type: 'subdomain' | 'domain'; value: string } | null {
    // 1. Explicit x-tenant-id header (can be subdomain or custom domain)
    if (headerTenant && headerTenant.trim().length > 0) {
      const clean = headerTenant.trim().toLowerCase();
      return {
        type: clean.includes('.') ? 'domain' : 'subdomain',
        value: clean.replace(/^www\./, ''),
      };
    }

    // 2. Explicit x-custom-domain header
    if (headerCustomDomain && headerCustomDomain.trim().length > 0) {
      const clean = headerCustomDomain.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').split('/')[0];
      return { type: 'domain', value: clean };
    }

    if (!hostHeader) return null;
    const cleanHost = hostHeader.split(':')[0].toLowerCase();

    // Ignore local / platform API hosts when no explicit header is sent
    if (
      cleanHost === 'localhost' ||
      cleanHost === '127.0.0.1' ||
      cleanHost.endsWith('.herokuapp.com') ||
      cleanHost === this.rootDomain ||
      cleanHost === `www.${this.rootDomain}` ||
      cleanHost === `api.${this.rootDomain}`
    ) {
      return null;
    }

    // 3. Subdomain of ROOT_DOMAIN (e.g. m-mobile.store.com)
    if (cleanHost.endsWith(`.${this.rootDomain}`)) {
      const sub = cleanHost.slice(0, -(this.rootDomain.length + 1));
      if (sub && sub !== 'www' && sub !== 'api' && !sub.includes('.')) {
        return { type: 'subdomain', value: sub };
      }
    }

    // 4. Custom domain (e.g. www.denizsanat.com or denizsanat.com)
    if (cleanHost.includes('.')) {
      return { type: 'domain', value: cleanHost.replace(/^www\./, '') };
    }

    return null;
  }

  private async resolveTenant(identifier: { type: 'subdomain' | 'domain'; value: string }): Promise<ITenantContext | null> {
    const cacheKey = `${identifier.type}:${identifier.value}`;
    const now = Date.now();
    const cached = this.cache.get(cacheKey);
    if (cached && cached.expiresAt > now) {
      return cached.data;
    }

    const query =
      identifier.type === 'subdomain'
        ? `SELECT id, subdomain, schema_name, business_type, active_modules, status
           FROM public.tenants
           WHERE subdomain = $1 AND deleted_at IS NULL
           LIMIT 1`
        : `SELECT id, subdomain, schema_name, business_type, active_modules, status
           FROM public.tenants
           WHERE (custom_domain = $1 OR subdomain = $1) AND deleted_at IS NULL
           LIMIT 1`;

    const rows = await this.dataSource.query(query, [identifier.value]);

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

    this.cache.set(cacheKey, { data: context, expiresAt: now + this.TTL_MS });
    return context;
  }
}
