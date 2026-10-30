import {
  CanActivate,
  ExecutionContext,
  Injectable,
  ForbiddenException,
  UnauthorizedException,
  BadRequestException,
} from '@nestjs/common';
import { UserRoles } from '../enums/UserRoles.enum';
import { TenantContextService } from '../../_tenancy/tenant-context.service';

@Injectable()
export class TenantAccessGuard implements CanActivate {
  constructor(private readonly tenantContext: TenantContextService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const user = request.user;
    const tenant =
      this.tenantContext.getTenantContext() ||
      request.tenantContext ||
      request.raw?.tenantContext;

    if (!user) {
      throw new UnauthorizedException('Authentication required to access tenant resources.');
    }

    if (!tenant || !tenant.schemaName) {
      throw new BadRequestException('Tenant context missing.');
    }

    // SUPER_ADMIN has platform-wide authority across all tenants
    if (user.role === UserRoles.SUPER_ADMIN) {
      return true;
    }

    // TENANT_ADMIN and STAFF are strictly isolated to their own tenant
    const userTenant = (user.tenantSubdomain || '').trim().toLowerCase();
    const resolvedSubdomain = (tenant.subdomain || '').trim().toLowerCase();
    const resolvedTenantId = (tenant.tenantId || '').trim().toLowerCase();

    if (!userTenant || (userTenant !== resolvedSubdomain && userTenant !== resolvedTenantId)) {
      throw new ForbiddenException(
        `Erişim engellendi: Bu mağaza (${resolvedSubdomain || resolvedTenantId}) üzerinde işlem yapma yetkiniz bulunmuyor.`,
      );
    }

    return true;
  }
}
