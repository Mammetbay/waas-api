import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { BaseTenantRepository } from '../_base/repository/base-tenant.repository';
import { TenantContextService } from '../_tenancy/tenant-context.service';
import { OrderEntity } from './orders.entity';
import { CreateOrdersRequestDto } from './dto/requests/create-orders-request.dto';
import { UpdateOrdersRequestDto } from './dto/requests/update-orders-request.dto';
import { ResponseMessages } from '../_common/enums/ResponseMessages.enum';
import { Status } from '../_common/enums/Status.enum';
import { DiscountType } from '../_common/enums/DiscountType.enum';

@Injectable()
export class OrdersService extends BaseTenantRepository<OrderEntity> {
  constructor(dataSource: DataSource, tenantContext: TenantContextService) {
    super(dataSource, tenantContext, 'orders');
  }

  async createOrder(dto: CreateOrdersRequestDto) {
    if (!dto.items || dto.items.length === 0) {
      throw new BadRequestException('Sipariş için en az bir ürün seçilmelidir.');
    }

    return this.withTenantScope(async (manager, schema) => {
      // 1. Fetch products from DB to strictly eliminate client-side price tampering
      let subtotal = 0;
      const orderItemsToInsert: Array<{
        productId: string;
        productName: string;
        quantity: number;
        unitPrice: number;
      }> = [];

      for (const item of dto.items) {
        const productRows = await manager.query(
          `SELECT "id", "name", "price", "stock", "status", "is_quote_only"
           FROM "${schema}"."products"
           WHERE "id" = $1 AND "deleted_at" IS NULL
           FOR UPDATE`,
          [item.productId],
        );

        if (!productRows || productRows.length === 0) {
          throw new NotFoundException(`Ürün bulunamadı: ${item.productId}`);
        }

        const product = productRows[0];

        if (product.status !== Status.ACTIVE) {
          throw new BadRequestException(`"${product.name}" isimli ürün şu anda satışta değil.`);
        }

        if (product.is_quote_only) {
          throw new BadRequestException(`"${product.name}" isimli ürün yalnızca teklif ile satılmaktadır.`);
        }

        const requestedQty = Number(item.quantity);
        if (requestedQty <= 0) {
          throw new BadRequestException('Ürün adedi 1 veya daha büyük olmalıdır.');
        }

        const currentStock = Number(product.stock);
        if (currentStock < requestedQty) {
          throw new BadRequestException(
            `"${product.name}" için yetersiz stok! Mevcut stok: ${currentStock}, talep edilen: ${requestedQty}`,
          );
        }

        // 2. Atomic stock decrement with concurrency protection
        const stockUpdateResult = await manager.query(
          `UPDATE "${schema}"."products"
           SET stock = stock - $1, updated_at = NOW()
           WHERE id = $2 AND stock >= $1 AND deleted_at IS NULL
           RETURNING stock`,
          [requestedQty, item.productId],
        );

        if (!stockUpdateResult || stockUpdateResult.length === 0) {
          throw new BadRequestException(
            `"${product.name}" için stok eşzamanlı olarak tükendi. Lütfen tekrar deneyin.`,
          );
        }

        const unitPrice = Number(product.price);
        subtotal += unitPrice * requestedQty;

        orderItemsToInsert.push({
          productId: product.id,
          productName: product.name,
          quantity: requestedQty,
          unitPrice,
        });
      }

      // 3. Server-side coupon discount calculation
      let discountAmount = 0;
      if (dto.couponCode && dto.couponCode.trim()) {
        const cleanCode = dto.couponCode.trim().toUpperCase();
        const discountRows = await manager.query(
          `SELECT * FROM "${schema}"."discounts"
           WHERE "code" = $1
             AND "status" = $2
             AND "start_date" <= NOW()
             AND "end_date" >= NOW()
             AND "deleted_at" IS NULL
           LIMIT 1`,
          [cleanCode, Status.ACTIVE],
        );

        if (!discountRows || discountRows.length === 0) {
          throw new BadRequestException('Kupon kodu geçersiz veya süresi dolmuş.');
        }

        const discount = discountRows[0];
        const val = Number(discount.value);
        if (discount.discount_type === DiscountType.PERCENTAGE) {
          discountAmount = (subtotal * val) / 100;
        } else {
          discountAmount = Math.min(val, subtotal);
        }
      }

      const totalAmount = Math.max(0, Number((subtotal - discountAmount).toFixed(2)));

      // 4. Upsert customer record by phone (customer identity)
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

      // 5. Insert order with validated total amount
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

      // 6. Insert order items snapshot
      for (const item of orderItemsToInsert) {
        await manager.query(
          `INSERT INTO "${schema}"."order_items" ("order_id", "product_id", "product_name", "quantity", "unit_price")
           VALUES ($1, $2, $3, $4, $5)`,
          [order.id, item.productId, item.productName, item.quantity, item.unitPrice],
        );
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
