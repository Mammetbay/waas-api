import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { REQUIRED_MODULES_KEY } from '../decorators/require-module.decorator';
import { AppModulesEnum } from '../enums/AppModules.enum';
import { ResponseMessages } from '../enums/ResponseMessages.enum';
import { ITenantContext } from '../interfaces/tenant-context.interface';
import { TenantContextService } from '../../_tenancy/tenant-context.service';

@Injectable()
export class ModuleAccessGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly tenantContext: TenantContextService,
  ) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredModules = this.reflector.getAllAndOverride<AppModulesEnum[]>(
      REQUIRED_MODULES_KEY,
      [context.getHandler(), context.getClass()],
    );
    if (!requiredModules || requiredModules.length === 0) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const tenant: ITenantContext | undefined =
      this.tenantContext.getTenantContext() ||
      request.tenantContext ||
      request.raw?.tenantContext;

    if (!tenant) {
      throw new ForbiddenException(ResponseMessages.TENANT_CONTEXT_MISSING);
    }

    const hasAllModules = requiredModules.every((mod) =>
      tenant.activeModules.includes(mod),
    );
    if (!hasAllModules) {
      throw new ForbiddenException(ResponseMessages.MODULE_NOT_ENABLED_FOR_TENANT);
    }

    return true;
  }
}
