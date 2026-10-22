import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsEnum, IsNotEmpty, IsOptional, IsString, MinLength } from 'class-validator';
import { UserRoles } from '../../../_common/enums/UserRoles.enum';

export class CreateUserRequestDto {
  @ApiProperty({ example: 'Staff Member' })
  @IsString()
  @IsNotEmpty()
  fullName: string;

  @ApiProperty({ example: 'staff@m-mobile.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'SecurePass123!' })
  @IsString()
  @MinLength(6)
  password: string;

  @ApiProperty({ enum: UserRoles, example: UserRoles.STAFF })
  @IsEnum(UserRoles)
  role: UserRoles;

  @ApiPropertyOptional({ example: 'm-mobile', description: 'Tenant subdomain if user belongs to a tenant' })
  @IsOptional()
  @IsString()
  tenantSubdomain?: string;
}
