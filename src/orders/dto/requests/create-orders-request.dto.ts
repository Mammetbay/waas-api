import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsArray,
  IsEmail,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsPositive,
  IsString,
  IsUUID,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { DeliveryType } from '../../../_common/enums/DeliveryType.enum';

export class OrderItemInputDto {
  @ApiProperty({ description: 'Target product ID' })
  @IsUUID()
  productId: string;

  @ApiProperty({ example: 1, description: 'Order quantity, must be at least 1' })
  @IsInt()
  @IsPositive()
  quantity: number;

  @ApiPropertyOptional({ example: 'iPhone 16 Pro 256GB' })
  @IsOptional()
  @IsString()
  productName?: string;

  @ApiPropertyOptional({ example: 64999.0 })
  @IsOptional()
  unitPrice?: number;
}

export class CreateOrdersRequestDto {
  @ApiProperty({ example: 'Mehmet Demir' })
  @IsString()
  @IsNotEmpty()
  customerName: string;

  @ApiProperty({ example: '+905320001122' })
  @IsString()
  @IsNotEmpty()
  customerPhone: string;

  @ApiPropertyOptional({ example: 'mehmet@example.com' })
  @IsOptional()
  @IsEmail()
  customerEmail?: string;

  @ApiProperty({ example: 'Kadıköy, İstanbul' })
  @IsString()
  @IsNotEmpty()
  shippingAddress: string;

  @ApiPropertyOptional({ enum: DeliveryType, default: DeliveryType.STANDARD_SHIPPING })
  @IsOptional()
  @IsEnum(DeliveryType)
  deliveryType?: DeliveryType;

  @ApiPropertyOptional({ example: 'SUMMER20', description: 'Optional coupon code for discount' })
  @IsOptional()
  @IsString()
  couponCode?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiProperty({ type: [OrderItemInputDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => OrderItemInputDto)
  items: OrderItemInputDto[];
}
