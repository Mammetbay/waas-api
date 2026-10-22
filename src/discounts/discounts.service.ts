import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { BaseTenantRepository } from '../_base/repository/base-tenant.repository';
import { TenantContextService } from '../_tenancy/tenant-context.service';
import { DiscountEntity } from './discounts.entity';
import { CreateDiscountsRequestDto } from './dto/requests/create-discounts-request.dto';
import { UpdateDiscountsRequestDto } from './dto/requests/update-discounts-request.dto';
import { ResponseMessages } from '../_common/enums/ResponseMessages.enum';
import { DiscountType } from '../_common/enums/DiscountType.enum';
import { Status } from '../_common/enums/Status.enum';

@Injectable()
export class DiscountsService extends BaseTenantRepository<DiscountEntity> {
  constructor(dataSource: DataSource, tenantContext: TenantContextService) {
    super(dataSource, tenantContext, 'discounts');
  }

  async create(dto: CreateDiscountsRequestDto) {
    return this.insertRow({
      code: dto.code.trim().toUpperCase(),
      discount_type: dto.discountType,
      value: dto.value,
      start_date: dto.startDate,
      end_date: dto.endDate,
    });
  }

  async getById(id: string) {
    const item = await this.findById(id);
    if (!item) throw new NotFoundException(ResponseMessages.NOT_FOUND);
    return item;
  }

  async validateCoupon(code: string, cartTotal = 0) {
    const cleanCode = code.trim().toUpperCase();
    const rows = await this.withTenantScope(async (manager, schema) => {
      return manager.query(
        `SELECT * FROM "${schema}"."discounts"
         WHERE "code" = $1
           AND "status" = $2
           AND "start_date" <= NOW()
           AND "end_date" >= NOW()
           AND "deleted_at" IS NULL
         LIMIT 1`,
        [cleanCode, Status.ACTIVE],
      );
    });

    if (!rows.length) {
      throw new BadRequestException('Coupon code is invalid or expired');
    }

    const discount = rows[0];
    const value = Number(discount.value);
    let discountAmount = 0;

    if (discount.discount_type === DiscountType.PERCENTAGE) {
      discountAmount = (cartTotal * value) / 100;
    } else {
      discountAmount = Math.min(value, cartTotal);
    }

    return {
      valid: true,
      code: discount.code,
      discountType: discount.discount_type,
      value,
      discountAmount: Number(discountAmount.toFixed(2)),
      newTotal: Number(Math.max(0, cartTotal - discountAmount).toFixed(2)),
    };
  }

  async update(id: string, dto: UpdateDiscountsRequestDto) {
    const updated = await this.updateRow(id, {
      code: dto.code ? dto.code.trim().toUpperCase() : undefined,
      discount_type: dto.discountType,
      value: dto.value,
      start_date: dto.startDate,
      end_date: dto.endDate,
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
