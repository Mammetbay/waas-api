import { Column, Entity } from 'typeorm';
import { BaseEntity } from '../_base/entity/base.entity';
import { DiscountType } from '../_common/enums/DiscountType.enum';
import { Status } from '../_common/enums/Status.enum';

@Entity({ name: 'discounts' })
export class DiscountEntity extends BaseEntity {
  @Column({ length: 50 })
  code: string;

  @Column({ name: 'discount_type', type: 'enum', enum: DiscountType })
  discountType: DiscountType;

  @Column({ type: 'numeric', precision: 10, scale: 2 })
  value: number;

  @Column({ name: 'start_date', type: 'timestamptz' })
  startDate: Date;

  @Column({ name: 'end_date', type: 'timestamptz' })
  endDate: Date;

  @Column({ type: 'enum', enum: Status, default: Status.ACTIVE })
  status: Status;
}
