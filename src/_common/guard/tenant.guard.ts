import { CanActivate, ExecutionContext, Injectable, BadRequestException } from '@nestjs/common';
import { ResponseMessages } from '../enums/ResponseMessages.enum';
import { TenantContextService } from '../../_tenancy/tenant-context.service';

@Injectable()
export class TenantGuard implements CanActivate {
  constructor(private readonly tenantContext: TenantContextService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const tenant =
      this.tenantContext.getTenantContext() ||
      request.tenantContext ||
      request.raw?.tenantContext;

    if (!tenant || !tenant.schemaName) {
      throw new BadRequestException(ResponseMessages.TENANT_CONTEXT_MISSING);
    }

    // Ensure it is synchronized everywhere
    request.tenantContext = tenant;
    if (request.raw) request.raw.tenantContext = tenant;
    this.tenantContext.setTenant(tenant);

    return true;
  }
}
