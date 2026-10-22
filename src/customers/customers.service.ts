import { Injectable, NotFoundException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { BaseTenantRepository } from '../_base/repository/base-tenant.repository';
import { TenantContextService } from '../_tenancy/tenant-context.service';
import { CustomerEntity } from './customers.entity';
import { CreateCustomerRequestDto } from './dto/requests/create-customer-request.dto';
import { UpdateCustomerRequestDto } from './dto/requests/update-customer-request.dto';
import { ResponseMessages } from '../_common/enums/ResponseMessages.enum';

@Injectable()
export class CustomersService extends BaseTenantRepository<CustomerEntity> {
  constructor(dataSource: DataSource, tenantContext: TenantContextService) {
    super(dataSource, tenantContext, 'customers');
  }

  async create(dto: CreateCustomerRequestDto): Promise<CustomerEntity> {
    return this.upsertByPhone({
      fullName: dto.fullName,
      phone: dto.phone,
      email: dto.email,
      address: dto.address,
      metadata: dto.metadata,
    });
  }

  /**
   * Upserts customer by phone number (primary identifier for buyer identity).
   * Used on checkout/order placement and customer registration.
   */
  async upsertByPhone(data: {
    fullName: string;
    phone: string;
    email?: string | null;
    address?: string | null;
    metadata?: Record<string, any>;
  }): Promise<CustomerEntity> {
    return this.withTenantScope(async (manager, schema) => {
      const rows = await manager.query(
        `INSERT INTO "${schema}"."customers" ("full_name", "phone", "email", "address", "metadata")
         VALUES ($1, $2, $3, $4, $5)
         ON CONFLICT ("phone") WHERE "deleted_at" IS NULL
         DO UPDATE SET
           "full_name" = EXCLUDED."full_name",
           "email" = COALESCE(EXCLUDED."email", "${schema}"."customers"."email"),
           "address" = COALESCE(EXCLUDED."address", "${schema}"."customers"."address"),
           "updated_at" = NOW()
         RETURNING *`,
        [
          data.fullName,
          data.phone,
          data.email ?? null,
          data.address ?? null,
          JSON.stringify(data.metadata ?? {}),
        ],
      );
      return rows[0];
    });
  }

  async getById(id: string): Promise<CustomerEntity> {
    const customer = await this.findById(id);
    if (!customer) throw new NotFoundException(ResponseMessages.NOT_FOUND);
    return customer;
  }

  async getByPhone(phone: string): Promise<CustomerEntity | null> {
    return this.withTenantScope(async (manager, schema) => {
      const rows = await manager.query(
        `SELECT * FROM "${schema}"."customers" WHERE "phone" = $1 AND "deleted_at" IS NULL LIMIT 1`,
        [phone],
      );
      return rows[0] ?? null;
    });
  }

  async update(id: string, dto: UpdateCustomerRequestDto): Promise<CustomerEntity> {
    const payload: Record<string, any> = {};
    if (dto.fullName !== undefined) payload.full_name = dto.fullName;
    if (dto.phone !== undefined) payload.phone = dto.phone;
    if (dto.email !== undefined) payload.email = dto.email;
    if (dto.address !== undefined) payload.address = dto.address;
    if (dto.metadata !== undefined) payload.metadata = JSON.stringify(dto.metadata);

    const updated = await this.updateRow(id, payload);
    if (!updated) throw new NotFoundException(ResponseMessages.NOT_FOUND);
    return updated;
  }

  async remove(id: string): Promise<{ id: string }> {
    const deleted = await this.softDeleteRow(id);
    if (!deleted) throw new NotFoundException(ResponseMessages.NOT_FOUND);
    return { id };
  }
}
