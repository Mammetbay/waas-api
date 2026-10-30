import { Column, Entity, Index } from 'typeorm';
import { BaseEntity } from '../_base/entity/base.entity';
import { UserRoles } from '../_common/enums/UserRoles.enum';
import { Status } from '../_common/enums/Status.enum';

@Entity({ name: 'users', schema: 'public' })
export class UserEntity extends BaseEntity {
  @Column({ name: 'full_name', length: 120 })
  fullName: string;

  @Index({ unique: true })
  @Column({ length: 150 })
  email: string;

  @Column({ name: 'password_hash', select: false })
  passwordHash: string;

  @Column({ name: 'refresh_token_hash', type: 'varchar', nullable: true, select: false })
  refreshTokenHash?: string | null;

  @Column({ type: 'enum', enum: UserRoles, default: UserRoles.TENANT_ADMIN })
  role: UserRoles;

  @Column({ name: 'tenant_subdomain', length: 80, nullable: true })
  tenantSubdomain?: string;

  @Column({ type: 'enum', enum: Status, default: Status.ACTIVE })
  status: Status;
}
