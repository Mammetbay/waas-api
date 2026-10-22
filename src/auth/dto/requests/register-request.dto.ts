import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsEnum, IsNotEmpty, IsOptional, IsString, MinLength } from 'class-validator';
import { UserRoles } from '../../../_common/enums/UserRoles.enum';

export class RegisterRequestDto {
  @ApiProperty({ example: 'Mammetbay Admin' })
  @IsString()
  @IsNotEmpty()
  fullName: string;

  @ApiProperty({ example: 'admin@store.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'StrongPass123!' })
  @IsString()
  @MinLength(6)
  password: string;

  @ApiPropertyOptional({ enum: UserRoles, default: UserRoles.SUPER_ADMIN })
  @IsOptional()
  @IsEnum(UserRoles)
  role?: UserRoles;

  @ApiPropertyOptional({ example: 'm-mobile' })
  @IsOptional()
  @IsString()
  tenantSubdomain?: string;
}
