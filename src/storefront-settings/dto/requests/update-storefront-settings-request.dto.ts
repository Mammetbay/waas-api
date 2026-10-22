import { PartialType } from '@nestjs/swagger';
import { CreateStorefrontSettingsRequestDto } from './create-storefront-settings-request.dto';

export class UpdateStorefrontSettingsRequestDto extends PartialType(CreateStorefrontSettingsRequestDto) {}
