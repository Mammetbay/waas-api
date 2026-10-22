import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { BaseTenantRepository } from '../_base/repository/base-tenant.repository';
import { TenantContextService } from '../_tenancy/tenant-context.service';
import { StorefrontSettingsEntity } from './storefront-settings.entity';
import { UpdateStorefrontSettingsRequestDto } from './dto/requests/update-storefront-settings-request.dto';

@Injectable()
export class StorefrontSettingsService extends BaseTenantRepository<StorefrontSettingsEntity> {
  constructor(dataSource: DataSource, tenantContext: TenantContextService) {
    super(dataSource, tenantContext, 'storefront_settings');
  }

  async getSettings() {
    const rows = await this.findAll();
    return rows[0] ?? null;
  }

  async updateSettings(dto: UpdateStorefrontSettingsRequestDto) {
    const current = await this.getSettings();
    if (!current) {
      return this.insertRow({
        store_title: dto.storeTitle ?? 'My Store',
        tagline: dto.tagline,
        primary_color: dto.primaryColor,
        accent_color: dto.accentColor,
        logo_url: dto.logoUrl,
        whatsapp_number: dto.whatsappNumber,
        instagram_handle: dto.instagramHandle,
        custom_meta: dto.customMeta ? JSON.stringify(dto.customMeta) : '{}',
      });
    }
    return this.updateRow((current as any).id, {
      store_title: dto.storeTitle,
      tagline: dto.tagline,
      primary_color: dto.primaryColor,
      accent_color: dto.accentColor,
      logo_url: dto.logoUrl,
      whatsapp_number: dto.whatsappNumber,
      instagram_handle: dto.instagramHandle,
      custom_meta: dto.customMeta ? JSON.stringify(dto.customMeta) : undefined,
    });
  }
}
