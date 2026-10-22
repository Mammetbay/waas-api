import { Column, Entity } from 'typeorm';
import { BaseEntity } from '../_base/entity/base.entity';
import { Status } from '../_common/enums/Status.enum';

@Entity({ name: 'quotes' })
export class QuoteEntity extends BaseEntity {
  @Column({ name: 'product_id', type: 'uuid', nullable: true })
  productId?: string;

  @Column({ name: 'customer_name', length: 120 })
  customerName: string;

  @Column({ name: 'customer_email', length: 150 })
  customerEmail: string;

  @Column({ name: 'customer_phone', length: 40, nullable: true })
  customerPhone?: string;

  @Column({ name: 'requested_dimensions', length: 120, nullable: true })
  requestedDimensions?: string;

  @Column({ name: 'custom_notes', type: 'text' })
  customNotes: string;

  @Column({ name: 'offered_price', type: 'numeric', precision: 12, scale: 2, nullable: true })
  offeredPrice?: number;

  @Column({ name: 'admin_reply', type: 'text', nullable: true })
  adminReply?: string;

  @Column({ type: 'enum', enum: Status, default: Status.PENDING })
  status: Status;
}
