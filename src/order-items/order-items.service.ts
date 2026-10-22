import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { BaseTenantRepository } from '../_base/repository/base-tenant.repository';
import { TenantContextService } from '../_tenancy/tenant-context.service';
import { OrderItemEntity } from './order-items.entity';

@Injectable()
export class OrderItemsService extends BaseTenantRepository<OrderItemEntity> {
  constructor(dataSource: DataSource, tenantContext: TenantContextService) {
    super(dataSource, tenantContext, 'order_items');
  }

  async findByOrderId(orderId: string) {
    return this.findAll('order_id = $1 AND deleted_at IS NULL', [orderId]);
  }
}
