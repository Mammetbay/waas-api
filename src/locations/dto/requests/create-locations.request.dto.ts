import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { LocationsEnum } from '../../../_common/enums/LocationsEnum.enum';

export class CreateLocationsRequestDto {
  @ApiProperty({ example: 'Merkez Şube' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiPropertyOptional({ enum: LocationsEnum })
  @IsOptional()
  @IsEnum(LocationsEnum)
  locationType?: LocationsEnum;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  address?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  phone?: string;
}
