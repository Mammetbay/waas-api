import { Column, Entity } from 'typeorm';
import { BaseEntity } from '../_base/entity/base.entity';

@Entity({ name: 'customers' })
export class CustomerEntity extends BaseEntity {
  @Column({ name: 'full_name', length: 120 })
  fullName: string;

  @Column({ length: 40 })
  phone: string;

  @Column({ length: 150, nullable: true })
  email?: string;

  @Column({ type: 'text', nullable: true })
  address?: string;

  @Column({ type: 'jsonb', default: {} })
  metadata: Record<string, any>;
}
