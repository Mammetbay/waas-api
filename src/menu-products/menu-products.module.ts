import { Module } from '@nestjs/common';
import { MenuProductsService } from './menu-products.service';
import { MenuProductsController } from './menu-products.controller';

@Module({
  controllers: [MenuProductsController],
  providers: [MenuProductsService],
  exports: [MenuProductsService],
})
export class MenuProductsModule {}
