import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class OrderItemResponseDto {
  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000' })
  id: string;

  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440001' })
  orderId: string;

  @ApiPropertyOptional({ example: '550e8400-e29b-41d4-a716-446655440002' })
  productId?: string;

  @ApiProperty({ example: 'iPhone 15' })
  productName: string;

  @ApiProperty({ example: 1 })
  quantity: number;

  @ApiProperty({ example: 999.99 })
  unitPrice: number;

  @ApiProperty()
  createdAt: Date;
}
