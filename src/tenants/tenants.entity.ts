import { Column, Entity, Index } from 'typeorm';
import { BaseEntity } from '../_base/entity/base.entity';
import { BusinessTypeEnum } from '../_common/enums/BusinessType.enum';
import { AppModulesEnum } from '../_common/enums/AppModules.enum';
import { Status } from '../_common/enums/Status.enum';

@Entity({ name: 'tenants', schema: 'public' })
export class TenantEntity extends BaseEntity {
  @Column({ name: 'business_name', length: 150 })
  businessName: string;

  @Index({ unique: true })
  @Column({ length: 80 })
  subdomain: string;

  @Index()
  @Column({ name: 'custom_domain', length: 150, nullable: true })
  customDomain?: string;

  @Index({ unique: true })
  @Column({ name: 'schema_name', length: 100 })
  schemaName: string;

  @Column({
    name: 'business_type',
    type: 'enum',
    enum: BusinessTypeEnum,
    default: BusinessTypeEnum.ECOMMERCE_STORE,
  })
  businessType: BusinessTypeEnum;

  @Column({
    name: 'active_modules',
    type: 'jsonb',
    default: [AppModulesEnum.STOREFRONT, AppModulesEnum.CATALOG],
  })
  activeModules: AppModulesEnum[];

  @Column({ name: 'owner_email', length: 150, nullable: true })
  ownerEmail?: string;

  @Column({ name: 'monthly_fee', type: 'numeric', precision: 10, scale: 2, default: 0 })
  monthlyFee: number;

  @Column({ type: 'enum', enum: Status, default: Status.ACTIVE })
  status: Status;

  @Column({ name: 'schema_version', type: 'integer', default: 0 })
  schemaVersion: number;
}
