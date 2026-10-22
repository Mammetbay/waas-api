import { ApiProperty } from '@nestjs/swagger';
import { IsEnum } from 'class-validator';
import { UserRoles } from '../../../_common/enums/UserRoles.enum';

export class UpdateUserRoleRequestDto {
  @ApiProperty({ enum: UserRoles })
  @IsEnum(UserRoles)
  role: UserRoles;
}
