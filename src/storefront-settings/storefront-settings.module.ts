import { Module } from '@nestjs/common';
import { StorefrontSettingsService } from './storefront-settings.service';
import { StorefrontSettingsController } from './storefront-settings.controller';

@Module({
  controllers: [StorefrontSettingsController],
  providers: [StorefrontSettingsService],
  exports: [StorefrontSettingsService],
})
export class StorefrontSettingsModule {}
