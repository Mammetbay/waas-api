import { PartialType } from '@nestjs/swagger';
import { CreateLocationsRequestDto } from './create-locations.request.dto';

export class UpdateLocationsRequestDto extends PartialType(CreateLocationsRequestDto) {}
