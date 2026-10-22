import { Injectable, NotFoundException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { BaseTenantRepository } from '../_base/repository/base-tenant.repository';
import { TenantContextService } from '../_tenancy/tenant-context.service';
import { CategoryEntity } from './category.entity';
import { CreateCategoryRequestDto } from './dto/requests/create-category-request.dto';
import { UpdateCategoryRequestDto } from './dto/requests/update-category-request.dto';
import { ResponseMessages } from '../_common/enums/ResponseMessages.enum';

@Injectable()
export class CategoryService extends BaseTenantRepository<CategoryEntity> {
  constructor(dataSource: DataSource, tenantContext: TenantContextService) {
    super(dataSource, tenantContext, 'categories');
  }

  async create(dto: CreateCategoryRequestDto) {
    return this.insertRow({
      name: dto.name,
      slug: dto.slug,
      description: dto.description,
    });
  }

  async getById(id: string) {
    const category = await this.findById(id);
    if (!category) throw new NotFoundException(ResponseMessages.NOT_FOUND);
    return category;
  }

  async update(id: string, dto: UpdateCategoryRequestDto) {
    const updated = await this.updateRow(id, {
      name: dto.name,
      slug: dto.slug,
      description: dto.description,
    });
    if (!updated) throw new NotFoundException(ResponseMessages.NOT_FOUND);
    return updated;
  }

  async remove(id: string) {
    const deleted = await this.softDeleteRow(id);
    if (!deleted) throw new NotFoundException(ResponseMessages.NOT_FOUND);
    return { id };
  }
}
