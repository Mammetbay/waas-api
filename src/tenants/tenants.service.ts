import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TenantEntity } from './tenants.entity';
import { CreateTenantRequestDto } from './dto/requests/create-tenant-request.dto';
import { UpdateTenantRequestDto } from './dto/requests/update-tenant-request.dto';
import { TenantMigrationService } from '../_tenancy/tenant-migration.service';
import { UsersService } from '../users/users.service';
import { ResponseMessages } from '../_common/enums/ResponseMessages.enum';
import { UserRoles } from '../_common/enums/UserRoles.enum';
import { AppModulesEnum } from '../_common/enums/AppModules.enum';
import { Status } from '../_common/enums/Status.enum';

@Injectable()
export class TenantsService {
  constructor(
    @InjectRepository(TenantEntity)
    private readonly tenantRepo: Repository<TenantEntity>,
    private readonly tenantMigrationService: TenantMigrationService,
    private readonly usersService: UsersService,
  ) {}

  async createTenant(dto: CreateTenantRequestDto): Promise<TenantEntity> {
    const cleanSubdomain = dto.subdomain.trim().toLowerCase();
    const existing = await this.tenantRepo.findOne({
      where: { subdomain: cleanSubdomain },
    });
    if (existing) {
      throw new BadRequestException('Subdomain is already registered');
    }

    const schemaName = `tenant_${cleanSubdomain.replace(/-/g, '_')}`;

    // 1. Provision isolated PostgreSQL schema and run all versioned migrations
    await this.tenantMigrationService.provisionTenantSchema(schemaName, dto.businessName);

    // 2. Save tenant metadata in public.tenants
    const tenant = this.tenantRepo.create({
      businessName: dto.businessName,
      subdomain: cleanSubdomain,
      schemaName,
      businessType: dto.businessType,
      activeModules: dto.activeModules,
      ownerEmail: dto.ownerEmail,
      monthlyFee: dto.monthlyFee ?? 0,
      schemaVersion: this.tenantMigrationService.getLatestVersion(),
      status: Status.ACTIVE,
    });
    const savedTenant = await this.tenantRepo.save(tenant);

    // 3. Automatically create initial Tenant-Admin user if credentials provided
    if (dto.ownerEmail && dto.adminPassword) {
      await this.usersService.createWithPassword({
        fullName: dto.adminFullName || `${dto.businessName} Admin`,
        email: dto.ownerEmail,
        password: dto.adminPassword,
        role: UserRoles.TENANT_ADMIN,
        tenantSubdomain: cleanSubdomain,
      });
    }

    return savedTenant;
  }

  async checkSubdomainAvailability(subdomain: string): Promise<{ subdomain: string; available: boolean }> {
    const clean = subdomain.trim().toLowerCase();
    if (!/^[a-z0-9-]+$/.test(clean)) {
      throw new BadRequestException('Subdomain can only contain lowercase letters, numbers, and hyphens');
    }
    const count = await this.tenantRepo.count({ where: { subdomain: clean } });
    return { subdomain: clean, available: count === 0 };
  }

  async findAllTenants(): Promise<TenantEntity[]> {
    return this.tenantRepo.find({ order: { createdAt: 'DESC' } });
  }

  async findTenantById(id: string): Promise<TenantEntity> {
    const tenant = await this.tenantRepo.findOne({ where: { id } });
    if (!tenant) {
      throw new NotFoundException(ResponseMessages.TENANT_NOT_FOUND);
    }
    return tenant;
  }

  async findTenantBySubdomain(subdomain: string): Promise<TenantEntity> {
    const tenant = await this.tenantRepo.findOne({ where: { subdomain: subdomain.trim().toLowerCase() } });
    if (!tenant) {
      throw new NotFoundException(ResponseMessages.TENANT_NOT_FOUND);
    }
    return tenant;
  }

  async updateTenant(id: string, dto: UpdateTenantRequestDto): Promise<TenantEntity> {
    const tenant = await this.findTenantById(id);
    Object.assign(tenant, dto);
    return this.tenantRepo.save(tenant);
  }

  async toggleModule(id: string, module: AppModulesEnum, enable: boolean): Promise<TenantEntity> {
    const tenant = await this.findTenantById(id);
    const modulesSet = new Set(tenant.activeModules);
    if (enable) {
      modulesSet.add(module);
    } else {
      modulesSet.delete(module);
    }
    tenant.activeModules = Array.from(modulesSet);
    return this.tenantRepo.save(tenant);
  }

  async removeTenant(id: string): Promise<{ id: string }> {
    const tenant = await this.findTenantById(id);
    tenant.status = Status.PASSIVE;
    await this.tenantRepo.softRemove(tenant);
    return { id };
  }

  async migrateAll(): Promise<{ migrated: number; skipped: number; failed: number }> {
    return this.tenantMigrationService.migrateAllTenants();
  }
}
