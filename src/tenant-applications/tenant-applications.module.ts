import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TenantApplicationEntity } from './tenant-application.entity';
import { TenantApplicationsService } from './tenant-applications.service';
import { TenantApplicationsController } from './tenant-applications.controller';
import { TenantsModule } from '../tenants/tenants.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([TenantApplicationEntity]),
    TenantsModule,
  ],
  controllers: [TenantApplicationsController],
  providers: [TenantApplicationsService],
  exports: [TenantApplicationsService],
})
export class TenantApplicationsModule {}
