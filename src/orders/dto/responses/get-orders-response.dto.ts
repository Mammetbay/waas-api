import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { DeliveryType } from '../../../_common/enums/DeliveryType.enum';
import { Status } from '../../../_common/enums/Status.enum';

export class OrderItemDto {
  @ApiProperty()
  id: string;

  @ApiPropertyOptional()
  productId?: string;

  @ApiProperty({ example: 'iPhone 15' })
  productName: string;

  @ApiProperty({ example: 1 })
  quantity: number;

  @ApiProperty({ example: 999.99 })
  unitPrice: number;
}

export class GetOrdersResponseDto {
  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000' })
  id: string;

  @ApiPropertyOptional({ example: '550e8400-e29b-41d4-a716-446655440099' })
  customerId?: string;

  @ApiProperty({ example: 'Ahmet Yılmaz' })
  customerName: string;

  @ApiProperty({ example: '+905551234567' })
  customerPhone: string;

  @ApiPropertyOptional({ example: 'ahmet@example.com' })
  customerEmail?: string;

  @ApiProperty({ example: 'Kadıköy, İstanbul' })
  shippingAddress: string;

  @ApiProperty({ enum: DeliveryType })
  deliveryType: DeliveryType;

  @ApiProperty({ example: 999.99 })
  totalAmount: number;

  @ApiPropertyOptional()
  notes?: string;

  @ApiProperty({ enum: Status })
  status: Status;

  @ApiPropertyOptional({ type: [OrderItemDto] })
  items?: OrderItemDto[];

  @ApiProperty()
  createdAt: Date;
}
