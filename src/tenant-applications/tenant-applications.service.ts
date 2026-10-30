import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { randomBytes } from 'crypto';
import { TenantApplicationEntity } from './tenant-application.entity';
import { CreateTenantApplicationRequestDto } from './dto/requests/create-tenant-application-request.dto';
import { ApproveTenantApplicationRequestDto } from './dto/requests/approve-tenant-application-request.dto';
import { TenantsService } from '../tenants/tenants.service';
import { ApplicationStatus } from './enums/application-status.enum';
import { BusinessTypeEnum } from '../_common/enums/BusinessType.enum';
import { AppModulesEnum } from '../_common/enums/AppModules.enum';
import { ResponseMessages } from '../_common/enums/ResponseMessages.enum';

@Injectable()
export class TenantApplicationsService {
  constructor(
    @InjectRepository(TenantApplicationEntity)
    private readonly applicationRepo: Repository<TenantApplicationEntity>,
    private readonly tenantsService: TenantsService,
  ) {}

  async createApplication(dto: CreateTenantApplicationRequestDto): Promise<TenantApplicationEntity> {
    const cleanSubdomain = dto.desiredSubdomain.trim().toLowerCase();

    // 1. Check if subdomain is already registered as an active tenant
    const availability = await this.tenantsService.checkSubdomainAvailability(cleanSubdomain);
    if (!availability.available) {
      throw new BadRequestException('Bu alt alan adı (subdomain) zaten kullanımda.');
    }

    // 2. Check if there is already a pending application for this subdomain
    const existingApp = await this.applicationRepo.findOne({
      where: { desiredSubdomain: cleanSubdomain, status: ApplicationStatus.PENDING },
    });
    if (existingApp) {
      throw new BadRequestException('Bu alt alan adı için zaten onay bekleyen bir başvuru bulunmaktadır.');
    }

    const application = this.applicationRepo.create({
      ...dto,
      desiredSubdomain: cleanSubdomain,
      status: ApplicationStatus.PENDING,
    });

    return this.applicationRepo.save(application);
  }

  async findAll(status?: ApplicationStatus): Promise<TenantApplicationEntity[]> {
    const where = status ? { status } : {};
    return this.applicationRepo.find({
      where,
      order: { createdAt: 'DESC' },
    });
  }

  async findById(id: string): Promise<TenantApplicationEntity> {
    const app = await this.applicationRepo.findOne({ where: { id } });
    if (!app) {
      throw new NotFoundException(ResponseMessages.NOT_FOUND);
    }
    return app;
  }

  async approve(id: string, dto: ApproveTenantApplicationRequestDto) {
    const application = await this.findById(id);
    if (application.status === ApplicationStatus.APPROVED) {
      throw new BadRequestException('Bu başvuru zaten daha önce onaylandı.');
    }

    const initialPassword = dto.adminPassword || `Admin!${randomBytes(4).toString('hex')}`;
    const activeModules = this.getDefaultModulesForBusinessType(application.businessType);

    // 1. Automatically provision tenant schema, tables, public.tenants row, admin user, and approve application inside one atomic transaction
    const tenant = await this.tenantsService.createTenant(
      {
        businessName: application.businessName,
        subdomain: application.desiredSubdomain,
        businessType: application.businessType,
        activeModules,
        ownerEmail: application.ownerEmail,
        monthlyFee: dto.monthlyFee ?? 0,
        adminFullName: application.ownerFullName,
        adminPassword: initialPassword,
      },
      {
        beforeCommit: async (manager) => {
          application.status = ApplicationStatus.APPROVED;
          if (dto.adminNotes) application.adminNotes = dto.adminNotes;
          await manager.getRepository(TenantApplicationEntity).save(application);
        },
      },
    );

    return {
      application,
      tenant,
      generatedCredentials: {
        email: application.ownerEmail,
        temporaryPassword: initialPassword,
      },
    };
  }

  async reject(id: string, adminNotes?: string): Promise<TenantApplicationEntity> {
    const application = await this.findById(id);
    application.status = ApplicationStatus.REJECTED;
    if (adminNotes) application.adminNotes = adminNotes;
    return this.applicationRepo.save(application);
  }

  private getDefaultModulesForBusinessType(businessType: BusinessTypeEnum): AppModulesEnum[] {
    switch (businessType) {
      case BusinessTypeEnum.ECOMMERCE_STORE:
        return [
          AppModulesEnum.STOREFRONT,
          AppModulesEnum.CATALOG,
          AppModulesEnum.ORDERS,
          AppModulesEnum.DISCOUNTS,
        ];
      case BusinessTypeEnum.ART_PORTFOLIO:
        return [
          AppModulesEnum.STOREFRONT,
          AppModulesEnum.CATALOG,
          AppModulesEnum.QUOTES,
          AppModulesEnum.GALLERY,
        ];
      case BusinessTypeEnum.SALON_SERVICE:
        return [
          AppModulesEnum.STOREFRONT,
          AppModulesEnum.CATALOG,
          AppModulesEnum.QUOTES,
        ];
      case BusinessTypeEnum.RESTAURANT_MENU:
        return [
          AppModulesEnum.STOREFRONT,
          AppModulesEnum.CATALOG,
          AppModulesEnum.MENUS,
          AppModulesEnum.LOCATIONS,
        ];
      default:
        return [AppModulesEnum.STOREFRONT, AppModulesEnum.CATALOG];
    }
  }
}
