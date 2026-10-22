import { Injectable, NotFoundException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { BaseTenantRepository } from '../_base/repository/base-tenant.repository';
import { TenantContextService } from '../_tenancy/tenant-context.service';
import { GalleryEntity } from './gallery.entity';
import { CreateGalleryRequestDto } from './dto/requests/create-gallery-request.dto';
import { UpdateGalleryRequestDto } from './dto/requests/update-gallery-request.dto';
import { ResponseMessages } from '../_common/enums/ResponseMessages.enum';
import { Status } from '../_common/enums/Status.enum';

@Injectable()
export class GalleryService extends BaseTenantRepository<GalleryEntity> {
  constructor(dataSource: DataSource, tenantContext: TenantContextService) {
    super(dataSource, tenantContext, 'gallery');
  }

  async create(dto: CreateGalleryRequestDto) {
    return this.insertRow({
      title: dto.title,
      description: dto.description,
      image_url: dto.imageUrl,
      media_id: dto.mediaId ?? null,
      category: dto.category ?? null,
      tags: JSON.stringify(dto.tags ?? []),
      display_order: dto.displayOrder ?? 0,
      is_featured: dto.isFeatured ?? false,
      status: dto.status ?? Status.ACTIVE,
    });
  }

  async findAllFiltered(filter?: { category?: string; tag?: string; isFeatured?: boolean }) {
    const conditions: string[] = ['deleted_at IS NULL'];
    const params: any[] = [];

    if (filter?.category) {
      params.push(filter.category);
      conditions.push(`category = $${params.length}`);
    }

    if (filter?.isFeatured !== undefined) {
      params.push(filter.isFeatured);
      conditions.push(`is_featured = $${params.length}`);
    }

    if (filter?.tag) {
      params.push(JSON.stringify([filter.tag]));
      conditions.push(`tags @> $${params.length}::jsonb`);
    }

    return this.withTenantScope(async (manager, schema) => {
      return manager.query(
        `SELECT * FROM "${schema}"."${this.tableName}"
         WHERE ${conditions.join(' AND ')}
         ORDER BY display_order ASC, created_at DESC`,
        params,
      );
    });
  }

  async getById(id: string) {
    const item = await this.findById(id);
    if (!item) throw new NotFoundException(ResponseMessages.NOT_FOUND);
    return item;
  }

  async update(id: string, dto: UpdateGalleryRequestDto) {
    const updated = await this.updateRow(id, {
      title: dto.title,
      description: dto.description,
      image_url: dto.imageUrl,
      media_id: dto.mediaId,
      category: dto.category,
      tags: dto.tags ? JSON.stringify(dto.tags) : undefined,
      display_order: dto.displayOrder,
      is_featured: dto.isFeatured,
      status: dto.status,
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
