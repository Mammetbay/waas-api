import { Column, Entity } from 'typeorm';
import { BaseEntity } from '../_base/entity/base.entity';
import { BusinessTypeEnum } from '../_common/enums/BusinessType.enum';
import { ApplicationStatus } from './enums/application-status.enum';

@Entity({ name: 'tenant_applications', schema: 'public' })
export class TenantApplicationEntity extends BaseEntity {
  @Column({ name: 'business_name', length: 150 })
  businessName: string;

  @Column({ name: 'desired_subdomain', length: 80 })
  desiredSubdomain: string;

  @Column({
    name: 'business_type',
    type: 'enum',
    enum: BusinessTypeEnum,
    default: BusinessTypeEnum.ECOMMERCE_STORE,
  })
  businessType: BusinessTypeEnum;

  @Column({ name: 'owner_full_name', length: 120 })
  ownerFullName: string;

  @Column({ name: 'owner_email', length: 150 })
  ownerEmail: string;

  @Column({ name: 'owner_phone', length: 40 })
  ownerPhone: string;

  @Column({ type: 'text', nullable: true })
  notes?: string;

  @Column({ type: 'enum', enum: ApplicationStatus, default: ApplicationStatus.PENDING })
  status: ApplicationStatus;

  @Column({ name: 'admin_notes', type: 'text', nullable: true })
  adminNotes?: string;
}
