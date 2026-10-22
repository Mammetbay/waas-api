import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Status } from '../../../_common/enums/Status.enum';

export class ProductResponseDto {
  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000' })
  id: string;

  @ApiPropertyOptional({ example: '550e8400-e29b-41d4-a716-446655440001' })
  categoryId?: string;

  @ApiProperty({ example: 'iPhone 15 Pro Max' })
  name: string;

  @ApiProperty({ example: 'iphone-15-pro-max' })
  slug: string;

  @ApiPropertyOptional({ example: '256GB Titanyum Mavi' })
  description?: string;

  @ApiProperty({ example: 1299.99 })
  price: number;

  @ApiProperty({ example: 15 })
  stock: number;

  @ApiProperty({ type: [String], example: ['https://minio.store.com/platform-media/tenant_m_mobile/products/p1.webp'] })
  imageUrls: string[];

  @ApiProperty({
    example: { storage: '256GB', color: 'Natural Titanium', imeiTracked: true },
    description: 'Dynamic JSONB attributes for vertical-specific fields',
  })
  attributes: Record<string, any>;

  @ApiProperty({ example: false, description: 'True for artist/custom quote items where price is negotiated' })
  isQuoteOnly: boolean;

  @ApiProperty({ enum: Status })
  status: Status;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}
