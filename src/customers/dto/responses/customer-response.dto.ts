import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CustomerResponseDto {
  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000' })
  id: string;

  @ApiProperty({ example: 'Ahmet Yılmaz' })
  fullName: string;

  @ApiProperty({ example: '+905551234567' })
  phone: string;

  @ApiPropertyOptional({ example: 'ahmet@example.com' })
  email?: string;

  @ApiPropertyOptional({ example: 'Atatürk Mah. No: 5, Kadıköy, İstanbul' })
  address?: string;

  @ApiPropertyOptional()
  metadata?: Record<string, any>;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}
