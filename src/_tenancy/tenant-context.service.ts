import { Injectable } from '@nestjs/common';
import { AsyncLocalStorage } from 'async_hooks';
import { ITenantContext } from '../_common/interfaces/tenant-context.interface';

@Injectable()
export class TenantContextService {
  private readonly storage = new AsyncLocalStorage<ITenantContext>();

  setTenant(context: ITenantContext): void {
    this.storage.enterWith(context);
  }

  runWithTenant<T>(context: ITenantContext, callback: () => T): T {
    this.storage.enterWith(context);
    return this.storage.run(context, callback);
  }

  getTenantContext(): ITenantContext | undefined {
    return this.storage.getStore();
  }

  getSchemaName(): string | undefined {
    return this.storage.getStore()?.schemaName;
  }

  getSubdomain(): string | undefined {
    return this.storage.getStore()?.subdomain;
  }
}
