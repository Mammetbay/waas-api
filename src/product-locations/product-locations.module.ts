import { Module } from '@nestjs/common';
import { ProductLocationsService } from './product-locations.service';
import { ProductLocationsController } from './product-locations.controller';

@Module({
  controllers: [ProductLocationsController],
  providers: [ProductLocationsService],
  exports: [ProductLocationsService],
})
export class ProductLocationsModule {}
