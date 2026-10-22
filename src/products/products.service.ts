import { Injectable, NotFoundException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { BaseTenantRepository } from '../_base/repository/base-tenant.repository';
import { TenantContextService } from '../_tenancy/tenant-context.service';
import { ProductEntity } from './products.entity';
import { CreateProductRequestDto } from './dto/requests/create-product-request.dto';
import { UpdateProductRequestDto } from './dto/requests/update-product-request.dto';
import { ResponseMessages } from '../_common/enums/ResponseMessages.enum';

@Injectable()
export class ProductsService extends BaseTenantRepository<ProductEntity> {
  constructor(dataSource: DataSource, tenantContext: TenantContextService) {
    super(dataSource, tenantContext, 'products');
  }

  async create(dto: CreateProductRequestDto) {
    return this.insertRow({
      category_id: dto.categoryId,
      name: dto.name,
      slug: dto.slug,
      description: dto.description,
      price: dto.price,
      stock: dto.stock ?? 0,
      image_urls: JSON.stringify(dto.imageUrls ?? []),
      attributes: JSON.stringify(dto.attributes ?? {}),
      is_quote_only: dto.isQuoteOnly ?? false,
    });
  }

  async findAllProducts(filter?: { categoryId?: string; isQuoteOnly?: boolean; search?: string }) {
    const conditions: string[] = ['deleted_at IS NULL'];
    const params: any[] = [];

    if (filter?.categoryId) {
      params.push(filter.categoryId);
      conditions.push(`category_id = $${params.length}`);
    }

    if (filter?.isQuoteOnly !== undefined) {
      params.push(filter.isQuoteOnly);
      conditions.push(`is_quote_only = $${params.length}`);
    }

    if (filter?.search) {
      params.push(`%${filter.search}%`);
      conditions.push(`(name ILIKE $${params.length} OR slug ILIKE $${params.length} OR description ILIKE $${params.length})`);
    }

    return this.findAll(conditions.join(' AND '), params);
  }

  async getById(id: string) {
    const item = await this.findById(id);
    if (!item) throw new NotFoundException(ResponseMessages.NOT_FOUND);
    return item;
  }

  async update(id: string, dto: UpdateProductRequestDto) {
    const updated = await this.updateRow(id, {
      category_id: dto.categoryId,
      name: dto.name,
      slug: dto.slug,
      description: dto.description,
      price: dto.price,
      stock: dto.stock,
      image_urls: dto.imageUrls ? JSON.stringify(dto.imageUrls) : undefined,
      attributes: dto.attributes ? JSON.stringify(dto.attributes) : undefined,
      is_quote_only: dto.isQuoteOnly,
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
