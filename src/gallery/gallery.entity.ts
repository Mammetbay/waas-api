import { Column, Entity } from 'typeorm';
import { BaseEntity } from '../_base/entity/base.entity';
import { Status } from '../_common/enums/Status.enum';

@Entity({ name: 'gallery' })
export class GalleryEntity extends BaseEntity {
  @Column({ length: 180 })
  title: string;

  @Column({ type: 'text', nullable: true })
  description?: string;

  @Column({ name: 'image_url', type: 'text' })
  imageUrl: string;

  @Column({ name: 'media_id', type: 'uuid', nullable: true })
  mediaId?: string;

  @Column({ length: 80, nullable: true })
  category?: string;

  @Column({ type: 'jsonb', default: [] })
  tags: string[];

  @Column({ name: 'display_order', type: 'int', default: 0 })
  displayOrder: number;

  @Column({ name: 'is_featured', type: 'boolean', default: false })
  isFeatured: boolean;

  @Column({ type: 'enum', enum: Status, default: Status.ACTIVE })
  status: Status;
}
