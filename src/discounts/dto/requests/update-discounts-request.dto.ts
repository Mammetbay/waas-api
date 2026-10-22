import { PartialType } from '@nestjs/swagger';
import { CreateDiscountsRequestDto } from './create-discounts-request.dto';

export class UpdateDiscountsRequestDto extends PartialType(CreateDiscountsRequestDto) {}
