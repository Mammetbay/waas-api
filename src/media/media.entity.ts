import { Column, Entity } from 'typeorm';
import { BaseEntity } from '../_base/entity/base.entity';

@Entity({ name: 'media' })
export class MediaEntity extends BaseEntity {
  @Column({ name: 'file_key', type: 'text' })
  fileKey: string;

  @Column({ name: 'original_name', length: 255 })
  originalName: string;

  @Column({ name: 'mime_type', length: 100 })
  mimeType: string;

  @Column({ type: 'integer' })
  size: number;

  @Column({ name: 'entity_type', length: 60, nullable: true })
  entityType?: string;

  @Column({ name: 'entity_id', type: 'uuid', nullable: true })
  entityId?: string;
}
