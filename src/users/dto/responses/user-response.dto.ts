import { ApiProperty } from '@nestjs/swagger';
import { UserRoles } from '../../../_common/enums/UserRoles.enum';

export class UserResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  fullName: string;

  @ApiProperty()
  email: string;

  @ApiProperty({ enum: UserRoles })
  role: UserRoles;

  @ApiProperty({ required: false })
  tenantSubdomain?: string;
}
