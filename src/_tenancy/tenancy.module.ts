import { Global, Module } from '@nestjs/common';
import { TenantContextService } from './tenant-context.service';
import { TenantMigrationService } from './tenant-migration.service';

@Global()
@Module({
  providers: [TenantContextService, TenantMigrationService],
  exports: [TenantContextService, TenantMigrationService],
})
export class TenancyModule {}
