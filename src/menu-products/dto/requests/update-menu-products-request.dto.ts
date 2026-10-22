import { PartialType } from '@nestjs/swagger';
import { CreateMenuProductsRequestDto } from './create-menu-products-request.dto';

export class UpdateMenuProductsRequestDto extends PartialType(CreateMenuProductsRequestDto) {}
