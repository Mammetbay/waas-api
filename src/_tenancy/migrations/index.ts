import { ITenantMigration } from './tenant-migration.interface';
import { InitialSchemaMigration } from './001-initial-schema.migration';
import { AddCustomersTableMigration } from './002-add-customers-table.migration';
import { AddMediaTableMigration } from './003-add-media-table.migration';
import { AddGalleryTableMigration } from './004-add-gallery-table.migration';
import { AddDeliverySettingsMigration } from './005-add-delivery-settings.migration';

export const TENANT_MIGRATIONS: ITenantMigration[] = [
  new InitialSchemaMigration(),
  new AddCustomersTableMigration(),
  new AddMediaTableMigration(),
  new AddGalleryTableMigration(),
  new AddDeliverySettingsMigration(),
];

