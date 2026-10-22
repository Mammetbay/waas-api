import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class MediaResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty({ example: 'tenant_m_mobile/products/uuid.webp' })
  fileKey: string;

  @ApiProperty({ example: 'photo.webp' })
  originalName: string;

  @ApiProperty({ example: 'image/webp' })
  mimeType: string;

  @ApiProperty({ example: 1048576 })
  size: number;

  @ApiPropertyOptional({ example: 'product' })
  entityType?: string;

  @ApiPropertyOptional({ example: '550e8400-e29b-41d4-a716-446655440000' })
  entityId?: string;

  @ApiProperty({ example: 'http://localhost:9000/platform-media/tenant_m_mobile/products/uuid.webp?token=...' })
  url: string;

  @ApiProperty()
  createdAt: Date;
}
