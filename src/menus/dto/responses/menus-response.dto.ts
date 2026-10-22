import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Status } from '../../../_common/enums/Status.enum';

export class MenusResponseDto {
  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000' })
  id: string;

  @ApiProperty({ example: 'Öğle Yemeği Menüsü' })
  title: string;

  @ApiPropertyOptional({ example: '11:00 - 15:00 arası geçerlidir' })
  description?: string;

  @ApiProperty({ enum: Status })
  status: Status;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}
