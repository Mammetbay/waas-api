import { Column, Entity } from 'typeorm';
import { BaseEntity } from '../_base/entity/base.entity';
import { Status } from '../_common/enums/Status.enum';

@Entity({ name: 'categories' })
export class CategoryEntity extends BaseEntity {
  @Column({ length: 120 })
  name: string;

  @Column({ length: 140 })
  slug: string;

  @Column({ type: 'text', nullable: true })
  description?: string;

  @Column({ type: 'enum', enum: Status, default: Status.ACTIVE })
  status: Status;
}
