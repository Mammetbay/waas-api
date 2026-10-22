import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, IsUUID } from 'class-validator';

export class UploadMediaRequestDto {
  @ApiPropertyOptional({ example: 'products', description: 'Folder/category under tenant namespace (e.g. products, storefront, gallery)' })
  @IsOptional()
  @IsString()
  folder?: string;

  @ApiPropertyOptional({ example: 'product', description: 'Associated entity type' })
  @IsOptional()
  @IsString()
  entityType?: string;

  @ApiPropertyOptional({ example: '550e8400-e29b-41d4-a716-446655440000', description: 'Associated entity ID' })
  @IsOptional()
  @IsUUID()
  entityId?: string;
}
