import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsObject, IsOptional, IsString } from 'class-validator';

export class CreateCustomerRequestDto {
  @ApiProperty({ example: 'Ahmet Yılmaz' })
  @IsString()
  @IsNotEmpty()
  fullName: string;

  @ApiProperty({ example: '+905551234567' })
  @IsString()
  @IsNotEmpty()
  phone: string;

  @ApiPropertyOptional({ example: 'ahmet@example.com' })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiPropertyOptional({ example: 'Atatürk Mah. No: 5, Kadıköy, İstanbul' })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiPropertyOptional({ example: { preferredContact: 'whatsapp' } })
  @IsOptional()
  @IsObject()
  metadata?: Record<string, any>;
}
