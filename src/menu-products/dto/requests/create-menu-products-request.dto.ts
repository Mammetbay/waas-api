import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNumber, IsOptional, IsUUID } from 'class-validator';

export class CreateMenuProductsRequestDto {
  @ApiProperty()
  @IsUUID()
  menuId: string;

  @ApiProperty()
  @IsUUID()
  productId: string;

  @ApiPropertyOptional({ example: 1 })
  @IsOptional()
  @IsNumber()
  displayOrder?: number;
}
