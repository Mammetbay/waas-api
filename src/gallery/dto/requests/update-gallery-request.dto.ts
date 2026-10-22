import { PartialType } from '@nestjs/swagger';
import { CreateGalleryRequestDto } from './create-gallery-request.dto';

export class UpdateGalleryRequestDto extends PartialType(CreateGalleryRequestDto) {}
