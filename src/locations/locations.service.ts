import { Injectable, NotFoundException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { BaseTenantRepository } from '../_base/repository/base-tenant.repository';
import { TenantContextService } from '../_tenancy/tenant-context.service';
import { LocationEntity } from './locations.entity';
import { CreateLocationsRequestDto } from './dto/requests/create-locations.request.dto';
import { UpdateLocationsRequestDto } from './dto/requests/update-locations.request.dto';
import { ResponseMessages } from '../_common/enums/ResponseMessages.enum';

@Injectable()
export class LocationsService extends BaseTenantRepository<LocationEntity> {
  constructor(dataSource: DataSource, tenantContext: TenantContextService) {
    super(dataSource, tenantContext, 'locations');
  }

  async create(dto: CreateLocationsRequestDto) {
    return this.insertRow({
      name: dto.name,
      location_type: dto.locationType ?? 'BRANCH',
      address: dto.address,
      phone: dto.phone,
    });
  }

  async getById(id: string) {
    const item = await this.findById(id);
    if (!item) throw new NotFoundException(ResponseMessages.NOT_FOUND);
    return item;
  }

  async update(id: string, dto: UpdateLocationsRequestDto) {
    const updated = await this.updateRow(id, {
      name: dto.name,
      location_type: dto.locationType,
      address: dto.address,
      phone: dto.phone,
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
