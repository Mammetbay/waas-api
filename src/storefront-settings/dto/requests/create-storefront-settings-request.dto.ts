import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsObject, IsOptional, IsString } from 'class-validator';

export class CreateStorefrontSettingsRequestDto {
  @ApiProperty({ example: 'M-Mobile Resmi Mağazası' })
  @IsString()
  @IsNotEmpty()
  storeTitle: string;

  @ApiPropertyOptional({ example: 'En Yeni Teknoloji, Aynı Gün Kargo' })
  @IsOptional()
  @IsString()
  tagline?: string;

  @ApiPropertyOptional({ example: '#0F172A' })
  @IsOptional()
  @IsString()
  primaryColor?: string;

  @ApiPropertyOptional({ example: '#2563EB' })
  @IsOptional()
  @IsString()
  accentColor?: string;

  @ApiPropertyOptional({ example: 'https://minio.store.com/platform-media/tenant_m_mobile/storefront/logo.webp' })
  @IsOptional()
  @IsString()
  logoUrl?: string;

  @ApiPropertyOptional({ example: '+905551234567' })
  @IsOptional()
  @IsString()
  whatsappNumber?: string;

  @ApiPropertyOptional({ example: '@mmobilestore' })
  @IsOptional()
  @IsString()
  instagramHandle?: string;

  @ApiPropertyOptional({ example: { heroBannerUrl: 'https://minio.store.com/platform-media/tenant_m_mobile/storefront/banner.webp' } })
  @IsOptional()
  @IsObject()
  customMeta?: Record<string, any>;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  onlineOrderingEnabled?: boolean;

  @ApiPropertyOptional({ example: ['STANDARD_SHIPPING', 'EXPRESS_COURIER', 'STORE_PICKUP'] })
  @IsOptional()
  enabledDeliveryTypes?: string[];
}
