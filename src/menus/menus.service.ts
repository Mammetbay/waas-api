import { Injectable, NotFoundException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { BaseTenantRepository } from '../_base/repository/base-tenant.repository';
import { TenantContextService } from '../_tenancy/tenant-context.service';
import { MenuEntity } from './menus.entity';
import { CreateMenusRequestDto } from './dto/requests/create-menus-request.dto';
import { UpdateMenusRequestDto } from './dto/requests/update-menus-request.dto';
import { ResponseMessages } from '../_common/enums/ResponseMessages.enum';

@Injectable()
export class MenusService extends BaseTenantRepository<MenuEntity> {
  constructor(dataSource: DataSource, tenantContext: TenantContextService) {
    super(dataSource, tenantContext, 'menus');
  }

  async create(dto: CreateMenusRequestDto) {
    return this.insertRow({ title: dto.title, description: dto.description });
  }

  async getById(id: string) {
    const item = await this.findById(id);
    if (!item) throw new NotFoundException(ResponseMessages.NOT_FOUND);
    return item;
  }

  async update(id: string, dto: UpdateMenusRequestDto) {
    const updated = await this.updateRow(id, { title: dto.title, description: dto.description });
    if (!updated) throw new NotFoundException(ResponseMessages.NOT_FOUND);
    return updated;
  }

  async remove(id: string) {
    const deleted = await this.softDeleteRow(id);
    if (!deleted) throw new NotFoundException(ResponseMessages.NOT_FOUND);
    return { id };
  }
}
