import { ApiProperty } from '@nestjs/swagger';

export class ProductLocationResponseDto {
  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000' })
  id: string;

  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440001' })
  productId: string;

  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440002' })
  locationId: string;

  @ApiProperty({ example: 25 })
  stockQuantity: number;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}
