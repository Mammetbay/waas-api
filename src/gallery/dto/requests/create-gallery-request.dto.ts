import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
} from 'class-validator';
import { Status } from '../../../_common/enums/Status.enum';

export class CreateGalleryRequestDto {
  @ApiProperty({ example: 'Sunset Over the Bosphorus' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiPropertyOptional({ example: 'Oil on canvas, 100x70cm, created in 2024.' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ example: 'http://localhost:9000/platform-media/tenant_artist/gallery/art1.webp' })
  @IsString()
  @IsNotEmpty()
  imageUrl: string;

  @ApiPropertyOptional({ example: '550e8400-e29b-41d4-a716-446655440000' })
  @IsUUID()
  @IsOptional()
  mediaId?: string;

  @ApiPropertyOptional({ example: 'Oil Painting' })
  @IsString()
  @IsOptional()
  category?: string;

  @ApiPropertyOptional({ example: ['oil', 'landscape', 'istanbul'], type: [String] })
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  tags?: string[];

  @ApiPropertyOptional({ example: 1, default: 0 })
  @IsNumber()
  @IsOptional()
  displayOrder?: number;

  @ApiPropertyOptional({ example: true, default: false })
  @IsBoolean()
  @IsOptional()
  isFeatured?: boolean;

  @ApiPropertyOptional({ enum: Status, default: Status.ACTIVE })
  @IsEnum(Status)
  @IsOptional()
  status?: Status;
}
