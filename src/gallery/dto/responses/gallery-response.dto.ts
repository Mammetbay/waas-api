import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Status } from '../../../_common/enums/Status.enum';

export class GalleryResponseDto {
  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000' })
  id: string;

  @ApiProperty({ example: 'Sunset Over the Bosphorus' })
  title: string;

  @ApiPropertyOptional({ example: 'Oil on canvas, 100x70cm, created in 2024.' })
  description?: string;

  @ApiProperty({ example: 'http://localhost:9000/platform-media/tenant_artist/gallery/art1.webp' })
  imageUrl: string;

  @ApiPropertyOptional({ example: '550e8400-e29b-41d4-a716-446655440001' })
  mediaId?: string;

  @ApiPropertyOptional({ example: 'Oil Painting' })
  category?: string;

  @ApiProperty({ example: ['oil', 'landscape', 'istanbul'], type: [String] })
  tags: string[];

  @ApiProperty({ example: 1 })
  displayOrder: number;

  @ApiProperty({ example: true })
  isFeatured: boolean;

  @ApiProperty({ enum: Status })
  status: Status;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}
