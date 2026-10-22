import { Injectable, NotFoundException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { BaseTenantRepository } from '../_base/repository/base-tenant.repository';
import { TenantContextService } from '../_tenancy/tenant-context.service';
import { MenuProductEntity } from './menu-products.entity';
import { CreateMenuProductsRequestDto } from './dto/requests/create-menu-products-request.dto';
import { UpdateMenuProductsRequestDto } from './dto/requests/update-menu-products-request.dto';
import { ResponseMessages } from '../_common/enums/ResponseMessages.enum';

@Injectable()
export class MenuProductsService extends BaseTenantRepository<MenuProductEntity> {
  constructor(dataSource: DataSource, tenantContext: TenantContextService) {
    super(dataSource, tenantContext, 'menu_products');
  }

  async create(dto: CreateMenuProductsRequestDto) {
    return this.insertRow({
      menu_id: dto.menuId,
      product_id: dto.productId,
      display_order: dto.displayOrder ?? 0,
    });
  }

  async findByMenuId(menuId: string) {
    return this.withTenantScope(async (manager, schema) => {
      return manager.query(
        `SELECT mp.*, p.name as product_name, p.price, p.image_urls
         FROM "${schema}"."menu_products" mp
         LEFT JOIN "${schema}"."products" p ON p.id = mp.product_id
         WHERE mp.menu_id = $1 AND mp.deleted_at IS NULL
         ORDER BY mp.display_order ASC`,
        [menuId],
      );
    });
  }

  async getById(id: string) {
    const item = await this.findById(id);
    if (!item) throw new NotFoundException(ResponseMessages.NOT_FOUND);
    return item;
  }

  async update(id: string, dto: UpdateMenuProductsRequestDto) {
    const updated = await this.updateRow(id, {
      display_order: dto.displayOrder,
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
