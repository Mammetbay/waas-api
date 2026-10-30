import { Body, Controller, Get, Patch, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { StorefrontSettingsService } from './storefront-settings.service';
import { UpdateStorefrontSettingsRequestDto } from './dto/requests/update-storefront-settings-request.dto';
import { BaseResponse } from '../_base/response/base.response';
import { ResponseMessages } from '../_common/enums/ResponseMessages.enum';
import { TenantGuard } from '../_common/guard/tenant.guard';
import { JwtAuthGuard } from '../_common/guard/jwt-auth.guard';
import { RolesGuard } from '../_common/guard/roles.guard';
import { TenantAccessGuard } from '../_common/guard/tenant-access.guard';
import { Roles } from '../_common/decorators/roles.decorator';
import { UserRoles } from '../_common/enums/UserRoles.enum';
import { CurrentTenant } from '../_common/decorators/current-tenant.decorator';
import { ITenantContext } from '../_common/interfaces/tenant-context.interface';

@ApiTags('Tenant Store: Storefront Theme & Branding')
@UseGuards(TenantGuard)
@Controller('storefront-settings')
export class StorefrontSettingsController {
  constructor(private readonly settingsService: StorefrontSettingsService) {}

  @Get()
  @ApiOperation({ summary: 'Get storefront theme, branding, and active modules (Public for storefront visitors)' })
  async getSettings(@CurrentTenant() tenant: ITenantContext) {
    const settings = await this.settingsService.getSettings();
    return BaseResponse.ok({
      tenant,
      settings,
    });
  }

  @Patch()
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard, TenantAccessGuard)
  @Roles(UserRoles.TENANT_ADMIN, UserRoles.SUPER_ADMIN)
  @ApiOperation({ summary: 'Update storefront branding, colors, and contact details (Tenant-Admin only)' })
  async updateSettings(@Body() dto: UpdateStorefrontSettingsRequestDto) {
    const updated = await this.settingsService.updateSettings(dto);
    return BaseResponse.ok(updated, ResponseMessages.UPDATED);
  }
}
