import { UserRoles } from '../enums/UserRoles.enum';

export interface IJwtPayload {
  sub: string;
  email: string;
  role: UserRoles;
  tenantSubdomain?: string;
}
