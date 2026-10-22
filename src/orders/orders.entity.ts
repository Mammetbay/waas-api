import { Column, Entity } from 'typeorm';
import { BaseEntity } from '../_base/entity/base.entity';
import { DeliveryType } from '../_common/enums/DeliveryType.enum';
import { Status } from '../_common/enums/Status.enum';

@Entity({ name: 'orders' })
export class OrderEntity extends BaseEntity {
  @Column({ name: 'customer_id', type: 'uuid', nullable: true })
  customerId?: string;

  @Column({ name: 'customer_name', length: 120 })
  customerName: string;

  @Column({ name: 'customer_phone', length: 40 })
  customerPhone: string;

  @Column({ name: 'customer_email', length: 150, nullable: true })
  customerEmail?: string;

  @Column({ name: 'shipping_address', type: 'text' })
  shippingAddress: string;

  @Column({ name: 'delivery_type', type: 'enum', enum: DeliveryType, default: DeliveryType.STANDARD_SHIPPING })
  deliveryType: DeliveryType;

  @Column({ name: 'total_amount', type: 'numeric', precision: 12, scale: 2, default: 0 })
  totalAmount: number;

  @Column({ type: 'text', nullable: true })
  notes?: string;

  @Column({ type: 'enum', enum: Status, default: Status.PENDING })
  status: Status;
}
