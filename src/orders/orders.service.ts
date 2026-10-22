import { Injectable, NotFoundException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { BaseTenantRepository } from '../_base/repository/base-tenant.repository';
import { TenantContextService } from '../_tenancy/tenant-context.service';
import { OrderEntity } from './orders.entity';
import { CreateOrdersRequestDto } from './dto/requests/create-orders-request.dto';
import { UpdateOrdersRequestDto } from './dto/requests/update-orders-request.dto';
import { ResponseMessages } from '../_common/enums/ResponseMessages.enum';

@Injectable()
export class OrdersService extends BaseTenantRepository<OrderEntity> {
  constructor(dataSource: DataSource, tenantContext: TenantContextService) {
    super(dataSource, tenantContext, 'orders');
  }

  async createOrder(dto: CreateOrdersRequestDto) {
    const totalAmount = dto.items.reduce(
      (sum, item) => sum + Number(item.unitPrice) * Number(item.quantity),
      0,
    );

    return this.withTenantScope(async (manager, schema) => {
      // 1. Upsert customer record by phone (customer identity)
      const customerRows = await manager.query(
        `INSERT INTO "${schema}"."customers" ("full_name", "phone", "email", "address")
         VALUES ($1, $2, $3, $4)
         ON CONFLICT ("phone") WHERE "deleted_at" IS NULL
         DO UPDATE SET
           "full_name" = EXCLUDED."full_name",
           "email" = COALESCE(EXCLUDED."email", "${schema}"."customers"."email"),
           "address" = COALESCE(EXCLUDED."address", "${schema}"."customers"."address"),
           "updated_at" = NOW()
         RETURNING "id"`,
        [
          dto.customerName,
          dto.customerPhone,
          dto.customerEmail ?? null,
          dto.shippingAddress,
        ],
      );
      const customerId = customerRows[0]?.id;

      // 2. Insert order with snapshot fields and customer_id FK
      const orderRows = await manager.query(
        `INSERT INTO "${schema}"."orders"
         ("customer_id", "customer_name", "customer_phone", "customer_email", "shipping_address", "delivery_type", "total_amount", "notes")
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
        [
          customerId,
          dto.customerName,
          dto.customerPhone,
          dto.customerEmail ?? null,
          dto.shippingAddress,
          dto.deliveryType ?? 'STANDARD_SHIPPING',
          totalAmount,
          dto.notes ?? null,
        ],
      );
      const order = orderRows[0];

      for (const item of dto.items) {
        await manager.query(
          `INSERT INTO "${schema}"."order_items" ("order_id", "product_id", "product_name", "quantity", "unit_price")
           VALUES ($1, $2, $3, $4, $5)`,
          [order.id, item.productId, item.productName, item.quantity, item.unitPrice],
        );

        if (item.productId) {
          await manager.query(
            `UPDATE "${schema}"."products"
             SET stock = GREATEST(0, stock - $1), updated_at = NOW()
             WHERE id = $2 AND deleted_at IS NULL`,
            [item.quantity, item.productId],
          );
        }
      }

      return order;
    });
  }

  async updateOrder(id: string, dto: UpdateOrdersRequestDto) {
    const updated = await this.updateRow(id, {
      status: dto.status,
      notes: dto.notes,
    });
    if (!updated) throw new NotFoundException(ResponseMessages.NOT_FOUND);
    return updated;
  }

  async getOrderWithItems(id: string) {
    const order = await this.findById(id);
    if (!order) throw new NotFoundException(ResponseMessages.NOT_FOUND);

    const items = await this.withTenantScope(async (manager, schema) => {
      return manager.query(
        `SELECT * FROM "${schema}"."order_items" WHERE "order_id" = $1 AND deleted_at IS NULL ORDER BY created_at ASC`,
        [id],
      );
    });

    return {
      ...order,
      items,
    };
  }
}
