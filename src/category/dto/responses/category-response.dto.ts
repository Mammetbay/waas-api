import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Status } from '../../../_common/enums/Status.enum';

export class CategoryResponseDto {
  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000' })
  id: string;

  @ApiProperty({ example: 'Akıllı Telefonlar' })
  name: string;

  @ApiProperty({ example: 'akilli-telefonlar' })
  slug: string;

  @ApiPropertyOptional({ example: 'En yeni akıllı telefon modelleri' })
  description?: string;

  @ApiProperty({ enum: Status })
  status: Status;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}
