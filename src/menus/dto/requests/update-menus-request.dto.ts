import { PartialType } from '@nestjs/swagger';
import { CreateMenusRequestDto } from './create-menus-request.dto';

export class UpdateMenusRequestDto extends PartialType(CreateMenusRequestDto) {}
