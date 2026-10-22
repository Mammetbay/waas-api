import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsArray,
  IsBoolean,
  IsNotEmpty,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  IsUUID,
} from 'class-validator';

export class CreateProductRequestDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  categoryId?: string;

  @ApiProperty({ example: 'iPhone 16 Pro 256GB / Soyut Yağlı Boya Tablo' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: 'iphone-16-pro-256gb' })
  @IsString()
  @IsNotEmpty()
  slug: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ example: 64999.0 })
  @IsNumber()
  price: number;

  @ApiPropertyOptional({ example: 15 })
  @IsOptional()
  @IsNumber()
  stock?: number;

  @ApiPropertyOptional({ example: ['https://cdn.store.com/p1.jpg'] })
  @IsOptional()
  @IsArray()
  imageUrls?: string[];

  @ApiPropertyOptional({
    example: { storage: '256GB', color: 'Natural Titanium', warrantyMonths: 24 },
    description: 'Custom JSONB attributes specific to the business type (Phone specs, Artwork size, Service duration)',
  })
  @IsOptional()
  @IsObject()
  attributes?: Record<string, any>;

  @ApiPropertyOptional({ example: false, description: 'True if customer requests custom quote instead of direct checkout' })
  @IsOptional()
  @IsBoolean()
  isQuoteOnly?: boolean;
}
