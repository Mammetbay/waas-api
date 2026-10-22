import { Injectable, NotFoundException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { BaseTenantRepository } from '../_base/repository/base-tenant.repository';
import { TenantContextService } from '../_tenancy/tenant-context.service';
import { ProductLocationEntity } from './product-locations.entity';
import { CreateProductLocationsRequestDto } from './dto/requests/create-product-locations-request.dto';
import { UpdateProductLocationsRequestDto } from './dto/requests/update-product-locations-request.dto';
import { ResponseMessages } from '../_common/enums/ResponseMessages.enum';

@Injectable()
export class ProductLocationsService extends BaseTenantRepository<ProductLocationEntity> {
  constructor(dataSource: DataSource, tenantContext: TenantContextService) {
    super(dataSource, tenantContext, 'product_locations');
  }

  async create(dto: CreateProductLocationsRequestDto) {
    return this.insertRow({
      product_id: dto.productId,
      location_id: dto.locationId,
      stock_quantity: dto.stockQuantity,
    });
  }

  async findByProduct(productId: string) {
    return this.withTenantScope(async (manager, schema) => {
      return manager.query(
        `SELECT pl.*, l.name as location_name, l.address, l.location_type
         FROM "${schema}"."product_locations" pl
         LEFT JOIN "${schema}"."locations" l ON l.id = pl.location_id
         WHERE pl.product_id = $1 AND pl.deleted_at IS NULL`,
        [productId],
      );
    });
  }

  async findByLocation(locationId: string) {
    return this.withTenantScope(async (manager, schema) => {
      return manager.query(
        `SELECT pl.*, p.name as product_name, p.price, p.slug
         FROM "${schema}"."product_locations" pl
         LEFT JOIN "${schema}"."products" p ON p.id = pl.product_id
         WHERE pl.location_id = $1 AND pl.deleted_at IS NULL`,
        [locationId],
      );
    });
  }

  async updateStock(id: string, dto: UpdateProductLocationsRequestDto) {
    const updated = await this.updateRow(id, {
      stock_quantity: dto.stockQuantity,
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
