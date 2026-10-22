import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class StorefrontSettingsResponseDto {
  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000' })
  id: string;

  @ApiProperty({ example: 'M-Mobile Store' })
  storeTitle: string;

  @ApiPropertyOptional({ example: 'En İyi Akıllı Telefonlar' })
  tagline?: string;

  @ApiPropertyOptional({ example: '#0F172A' })
  primaryColor?: string;

  @ApiPropertyOptional({ example: '#2563EB' })
  accentColor?: string;

  @ApiPropertyOptional({ example: 'https://minio.store.com/platform-media/tenant_m_mobile/storefront/logo.webp' })
  logoUrl?: string;

  @ApiPropertyOptional({ example: '+905551234567' })
  whatsappNumber?: string;

  @ApiPropertyOptional({ example: 'mmobilestore' })
  instagramHandle?: string;

  @ApiPropertyOptional({ example: { metaDescription: 'En uygun telefonlar' } })
  customMeta?: Record<string, any>;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}
