import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { ITenantContext } from '../interfaces/tenant-context.interface';

export const CurrentTenant = createParamDecorator(
  (data: keyof ITenantContext | undefined, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    const tenant: ITenantContext | undefined = request.tenantContext;
    return data ? tenant?.[data] : tenant;
  },
);
