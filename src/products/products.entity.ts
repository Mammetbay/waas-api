import { Column, Entity } from 'typeorm';
import { BaseEntity } from '../_base/entity/base.entity';
import { Status } from '../_common/enums/Status.enum';

@Entity({ name: 'products' })
export class ProductEntity extends BaseEntity {
  @Column({ name: 'category_id', type: 'uuid', nullable: true })
  categoryId?: string;

  @Column({ length: 180 })
  name: string;

  @Column({ length: 200 })
  slug: string;

  @Column({ type: 'text', nullable: true })
  description?: string;

  @Column({ type: 'numeric', precision: 12, scale: 2, default: 0 })
  price: number;

  @Column({ type: 'int', default: 0 })
  stock: number;

  @Column({ name: 'image_urls', type: 'jsonb', default: [] })
  imageUrls: string[];

  @Column({
    type: 'jsonb',
    default: {},
    comment: 'Flexible tenant attributes: e.g. {storage: "256GB"} for phone store or {dimensions: "70x100cm", medium: "Oil"} for painter',
  })
  attributes: Record<string, any>;

  @Column({ name: 'is_quote_only', type: 'boolean', default: false })
  isQuoteOnly: boolean;

  @Column({ type: 'enum', enum: Status, default: Status.ACTIVE })
  status: Status;
}
