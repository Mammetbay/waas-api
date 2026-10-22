import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
} from 'class-validator';
import { BusinessTypeEnum } from '../../../_common/enums/BusinessType.enum';

export class CreateTenantApplicationRequestDto {
  @ApiProperty({ example: 'M-Mobile Telefon Mağazası' })
  @IsString()
  @IsNotEmpty()
  businessName: string;

  @ApiProperty({ example: 'm-mobile', description: 'Desired subdomain (lowercase letters, numbers, hyphens)' })
  @IsString()
  @IsNotEmpty()
  @Matches(/^[a-z0-9-]+$/, {
    message: 'Subdomain can only contain lowercase letters, numbers, and hyphens',
  })
  desiredSubdomain: string;

  @ApiProperty({ enum: BusinessTypeEnum, default: BusinessTypeEnum.ECOMMERCE_STORE })
  @IsEnum(BusinessTypeEnum)
  businessType: BusinessTypeEnum;

  @ApiProperty({ example: 'Ahmet Yılmaz' })
  @IsString()
  @IsNotEmpty()
  ownerFullName: string;

  @ApiProperty({ example: 'ahmet@m-mobile.com' })
  @IsEmail()
  ownerEmail: string;

  @ApiProperty({ example: '+905551234567' })
  @IsString()
  @IsNotEmpty()
  ownerPhone: string;

  @ApiPropertyOptional({ example: 'Telefon aksesuarları ve tamir hizmeti sunuyoruz.' })
  @IsString()
  @IsOptional()
  notes?: string;
}
