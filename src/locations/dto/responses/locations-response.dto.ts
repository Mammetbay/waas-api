import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { LocationsEnum } from '../../../_common/enums/LocationsEnum.enum';
import { Status } from '../../../_common/enums/Status.enum';

export class LocationsResponseDto {
  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000' })
  id: string;

  @ApiProperty({ example: 'Kadıköy Şubesi' })
  name: string;

  @ApiProperty({ enum: LocationsEnum, example: LocationsEnum.BRANCH })
  locationType: LocationsEnum;

  @ApiPropertyOptional({ example: 'Bağdat Cad. No: 12, Kadıköy, İstanbul' })
  address?: string;

  @ApiPropertyOptional({ example: '+902161234567' })
  phone?: string;

  @ApiProperty({ enum: Status })
  status: Status;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}
