import { PartialType } from '@nestjs/swagger';
import { CreateProductLocationsRequestDto } from './create-product-locations-request.dto';

export class UpdateProductLocationsRequestDto extends PartialType(CreateProductLocationsRequestDto) {}
