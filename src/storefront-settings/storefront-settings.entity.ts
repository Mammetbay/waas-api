import { Column, Entity } from 'typeorm';
import { BaseEntity } from '../_base/entity/base.entity';

@Entity({ name: 'storefront_settings' })
export class StorefrontSettingsEntity extends BaseEntity {
  @Column({ name: 'store_title', length: 150 })
  storeTitle: string;

  @Column({ length: 255, nullable: true })
  tagline?: string;

  @Column({ name: 'primary_color', length: 20, default: '#0F172A' })
  primaryColor: string;

  @Column({ name: 'accent_color', length: 20, default: '#2563EB' })
  accentColor: string;

  @Column({ name: 'logo_url', type: 'text', nullable: true })
  logoUrl?: string;

  @Column({ name: 'whatsapp_number', length: 30, nullable: true })
  whatsappNumber?: string;

  @Column({ name: 'instagram_handle', length: 100, nullable: true })
  instagramHandle?: string;

  @Column({ name: 'custom_meta', type: 'jsonb', default: {} })
  customMeta: Record<string, any>;

  @Column({ name: 'online_ordering_enabled', type: 'boolean', default: true })
  onlineOrderingEnabled: boolean;

  @Column({
    name: 'enabled_delivery_types',
    type: 'jsonb',
    default: ['STANDARD_SHIPPING', 'EXPRESS_COURIER', 'STORE_PICKUP', 'DIGITAL_DELIVERY'],
  })
  enabledDeliveryTypes: string[];
}
