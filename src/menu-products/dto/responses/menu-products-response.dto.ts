import { ApiProperty } from '@nestjs/swagger';

export class MenuProductsResponseDto {
  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000' })
  id: string;

  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440001' })
  menuId: string;

  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440002' })
  productId: string;

  @ApiProperty({ example: 0 })
  displayOrder: number;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}
