import { Column, Entity } from 'typeorm';
import { BaseEntity } from '../_base/entity/base.entity';

@Entity({ name: 'product_locations' })
export class ProductLocationEntity extends BaseEntity {
  @Column({ name: 'product_id', type: 'uuid' })
  productId: string;

  @Column({ name: 'location_id', type: 'uuid' })
  locationId: string;

  @Column({ name: 'stock_quantity', type: 'int', default: 0 })
  stockQuantity: number;
}
