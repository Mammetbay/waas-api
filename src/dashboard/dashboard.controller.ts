import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { DashboardService } from './dashboard.service';
import { BaseResponse } from '../_base/response/base.response';
import { ResponseMessages } from '../_common/enums/ResponseMessages.enum';
import { TenantGuard } from '../_common/guard/tenant.guard';
import { JwtAuthGuard } from '../_common/guard/jwt-auth.guard';
import { RolesGuard } from '../_common/guard/roles.guard';
import { TenantAccessGuard } from '../_common/guard/tenant-access.guard';
import { Roles } from '../_common/decorators/roles.decorator';
import { UserRoles } from '../_common/enums/UserRoles.enum';

@ApiTags('Dashboard & Metrics')
@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('store')
  @ApiBearerAuth()
  @UseGuards(TenantGuard, JwtAuthGuard, RolesGuard, TenantAccessGuard)
  @Roles(UserRoles.TENANT_ADMIN, UserRoles.SUPER_ADMIN)
  @ApiOperation({
    summary: 'Consolidated store analytics for tenant owner (Revenue, Orders, Low Stock, Quotes)',
  })
  async getStoreMetrics() {
    const result = await this.dashboardService.getStoreDashboard();
    return BaseResponse.ok(result, ResponseMessages.SUCCESS);
  }

  @Get('platform')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRoles.SUPER_ADMIN)
  @ApiOperation({
    summary: 'Platform-level SaaS overview for Super-Admin (MRR, Tenants, Business Types, Users)',
  })
  async getPlatformMetrics() {
    const result = await this.dashboardService.getPlatformDashboard();
    return BaseResponse.ok(result, ResponseMessages.SUCCESS);
  }
}
