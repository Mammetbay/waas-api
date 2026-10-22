import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsOptional, IsString, IsUUID } from 'class-validator';

export class CreateQuoteRequestDto {
  @ApiPropertyOptional({ description: 'Optional reference artwork/product ID' })
  @IsOptional()
  @IsUUID()
  productId?: string;

  @ApiProperty({ example: 'Zeynep Kaya' })
  @IsString()
  @IsNotEmpty()
  customerName: string;

  @ApiProperty({ example: 'zeynep@example.com' })
  @IsEmail()
  customerEmail: string;

  @ApiPropertyOptional({ example: '+905551112233' })
  @IsOptional()
  @IsString()
  customerPhone?: string;

  @ApiPropertyOptional({ example: '100x140 cm Tuval Üzerine Yağlı Boya' })
  @IsOptional()
  @IsString()
  requestedDimensions?: string;

  @ApiProperty({ example: 'Salonum için mavi ve altın tonlarında özel boyutlu bir çalışma istiyorum.' })
  @IsString()
  @IsNotEmpty()
  customNotes: string;
}
