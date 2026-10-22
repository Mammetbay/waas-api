import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateCategoryRequestDto {
  @ApiProperty({ example: 'Akıllı Telefonlar' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: 'akilli-telefonlar' })
  @IsString()
  @IsNotEmpty()
  slug: string;

  @ApiPropertyOptional({ example: 'En yeni iPhone ve Samsung modelleri' })
  @IsOptional()
  @IsString()
  description?: string;
}
