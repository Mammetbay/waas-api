import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsArray,
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Matches,
  MinLength,
} from 'class-validator';
import { BusinessTypeEnum } from '../../../_common/enums/BusinessType.enum';
import { AppModulesEnum } from '../../../_common/enums/AppModules.enum';

export class CreateTenantRequestDto {
  @ApiProperty({ example: 'M-Mobile Telefon Mağazası' })
  @IsString()
  @IsNotEmpty()
  businessName: string;

  @ApiProperty({ example: 'm-mobile', description: 'Subdomain slug -> m-mobile.store.com' })
  @IsString()
  @Matches(/^[a-z0-9-]+$/, {
    message: 'Subdomain can only contain lowercase letters, numbers, and hyphens',
  })
  subdomain: string;

  @ApiPropertyOptional({
    example: 'mmobile.com.tr',
    description: 'Optional custom domain mapped to this tenant (CNAME)',
  })
  @IsOptional()
  @IsString()
  customDomain?: string;

  @ApiProperty({ enum: BusinessTypeEnum, example: BusinessTypeEnum.ECOMMERCE_STORE })
  @IsEnum(BusinessTypeEnum)
  businessType: BusinessTypeEnum;

  @ApiProperty({
    enum: AppModulesEnum,
    isArray: true,
    example: [AppModulesEnum.STOREFRONT, AppModulesEnum.CATALOG, AppModulesEnum.ORDERS],
  })
  @IsArray()
  @IsEnum(AppModulesEnum, { each: true })
  activeModules: AppModulesEnum[];

  @ApiPropertyOptional({ example: 'owner@m-mobile.com' })
  @IsOptional()
  @IsEmail()
  ownerEmail?: string;

  @ApiPropertyOptional({ example: 49.99 })
  @IsOptional()
  @IsNumber()
  monthlyFee?: number;

  @ApiPropertyOptional({ example: 'Admin User', description: 'Full name for initial Tenant-Admin user' })
  @IsOptional()
  @IsString()
  adminFullName?: string;

  @ApiPropertyOptional({ example: 'SecureTenantPass123!', description: 'Password for initial Tenant-Admin user' })
  @IsOptional()
  @IsString()
  @MinLength(6)
  adminPassword?: string;
}
