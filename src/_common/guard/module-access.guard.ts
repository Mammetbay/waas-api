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

@Injectable()
export class ModuleAccessGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredModules = this.reflector.getAllAndOverride<AppModulesEnum[]>(
      REQUIRED_MODULES_KEY,
      [context.getHandler(), context.getClass()],
    );
    if (!requiredModules || requiredModules.length === 0) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const tenant: ITenantContext | undefined = request.tenantContext;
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
