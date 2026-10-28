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
    const row: any = rows[0] ?? null;
    if (!row) return null;
    return {
      ...row,
      storeTitle: row.storeTitle || row.store_title,
      tagline: row.tagline,
      primaryColor: row.primaryColor || row.primary_color || '#0F172A',
      accentColor: row.accentColor || row.accent_color || '#2563EB',
      logoUrl: row.logoUrl || row.logo_url,
      whatsappNumber: row.whatsappNumber || row.whatsapp_number,
      instagramHandle: row.instagramHandle || row.instagram_handle,
      customMeta: row.customMeta || row.custom_meta || {},
      onlineOrderingEnabled:
        row.onlineOrderingEnabled !== undefined
          ? row.onlineOrderingEnabled
          : row.online_ordering_enabled !== undefined
            ? Boolean(row.online_ordering_enabled)
            : true,
      enabledDeliveryTypes:
        row.enabledDeliveryTypes ||
        row.enabled_delivery_types || [
          'STANDARD_SHIPPING',
          'EXPRESS_COURIER',
          'STORE_PICKUP',
          'DIGITAL_DELIVERY',
        ],
    };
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
        online_ordering_enabled: dto.onlineOrderingEnabled !== undefined ? dto.onlineOrderingEnabled : true,
        enabled_delivery_types: dto.enabledDeliveryTypes ? JSON.stringify(dto.enabledDeliveryTypes) : '["STANDARD_SHIPPING", "EXPRESS_COURIER", "STORE_PICKUP", "DIGITAL_DELIVERY"]',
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
      online_ordering_enabled: dto.onlineOrderingEnabled !== undefined ? dto.onlineOrderingEnabled : undefined,
      enabled_delivery_types: dto.enabledDeliveryTypes ? JSON.stringify(dto.enabledDeliveryTypes) : undefined,
    });
  }
}
