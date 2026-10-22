import { CanActivate, ExecutionContext, Injectable, BadRequestException } from '@nestjs/common';
import { ResponseMessages } from '../enums/ResponseMessages.enum';

@Injectable()
export class TenantGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    if (!request.tenantContext || !request.tenantContext.schemaName) {
      throw new BadRequestException(ResponseMessages.TENANT_CONTEXT_MISSING);
    }
    return true;
  }
}
