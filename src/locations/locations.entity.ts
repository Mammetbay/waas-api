import { Column, Entity } from 'typeorm';
import { BaseEntity } from '../_base/entity/base.entity';
import { LocationsEnum } from '../_common/enums/LocationsEnum.enum';
import { Status } from '../_common/enums/Status.enum';

@Entity({ name: 'locations' })
export class LocationEntity extends BaseEntity {
  @Column({ length: 120 })
  name: string;

  @Column({ name: 'location_type', type: 'enum', enum: LocationsEnum, default: LocationsEnum.BRANCH })
  locationType: LocationsEnum;

  @Column({ type: 'text', nullable: true })
  address?: string;

  @Column({ length: 40, nullable: true })
  phone?: string;

  @Column({ type: 'enum', enum: Status, default: Status.ACTIVE })
  status: Status;
}
