import { Column, Entity } from 'typeorm';
import { BaseEntity } from '../_base/entity/base.entity';

@Entity({ name: 'menu_products' })
export class MenuProductEntity extends BaseEntity {
  @Column({ name: 'menu_id', type: 'uuid' })
  menuId: string;

  @Column({ name: 'product_id', type: 'uuid' })
  productId: string;

  @Column({ name: 'display_order', type: 'int', default: 0 })
  displayOrder: number;
}
