import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString, MinLength } from 'class-validator';
import { UserRoles } from '../../../_common/enums/UserRoles.enum';
import { Status } from '../../../_common/enums/Status.enum';

export class UpdateUserRequestDto {
  @ApiPropertyOptional({ example: 'Ahmet Yılmaz' })
  @IsOptional()
  @IsString()
  fullName?: string;

  @ApiPropertyOptional({ example: 'm-mobile', description: 'Tenant subdomain the user is assigned to' })
  @IsOptional()
  @IsString()
  tenantSubdomain?: string;

  @ApiPropertyOptional({ enum: UserRoles, example: UserRoles.TENANT_ADMIN })
  @IsOptional()
  @IsEnum(UserRoles)
  role?: UserRoles;

  @ApiPropertyOptional({ enum: Status, example: Status.ACTIVE })
  @IsOptional()
  @IsEnum(Status)
  status?: Status;

  @ApiPropertyOptional({ example: 'NewPassword123!', description: 'Optional new password if resetting' })
  @IsOptional()
  @IsString()
  @MinLength(6)
  password?: string;
}
