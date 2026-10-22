import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { TenantsService } from './tenants.service';
import { CreateTenantRequestDto } from './dto/requests/create-tenant-request.dto';
import { UpdateTenantRequestDto } from './dto/requests/update-tenant-request.dto';
import { BaseResponse } from '../_base/response/base.response';
import { ResponseMessages } from '../_common/enums/ResponseMessages.enum';
import { JwtAuthGuard } from '../_common/guard/jwt-auth.guard';
import { RolesGuard } from '../_common/guard/roles.guard';
import { Roles } from '../_common/decorators/roles.decorator';
import { UserRoles } from '../_common/enums/UserRoles.enum';
import { AppModulesEnum } from '../_common/enums/AppModules.enum';

@ApiTags('Platform Super-Admin: Tenants (public.tenants)')
@Controller('tenants')
export class TenantsController {
  constructor(private readonly tenantsService: TenantsService) {}

  @Get('check-subdomain/:subdomain')
  @ApiOperation({ summary: 'Check if a subdomain is available (Public for onboarding forms)' })
  async checkSubdomain(@Param('subdomain') subdomain: string) {
    const result = await this.tenantsService.checkSubdomainAvailability(subdomain);
    return BaseResponse.ok(result);
  }

  @Post()
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRoles.SUPER_ADMIN)
  @ApiOperation({
    summary: 'Onboard a new business, assign subdomain, auto-create PostgreSQL schema & initial admin',
  })
  async create(@Body() dto: CreateTenantRequestDto) {
    const tenant = await this.tenantsService.createTenant(dto);
    return BaseResponse.ok(tenant, ResponseMessages.CREATED);
  }

  @Get()
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRoles.SUPER_ADMIN)
  @ApiOperation({ summary: 'List all managed business stores (Super-Admin only)' })
  async findAll() {
    const list = await this.tenantsService.findAllTenants();
    return BaseResponse.ok(list);
  }

  @Get(':id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRoles.SUPER_ADMIN)
  @ApiOperation({ summary: 'Get single tenant details' })
  async findOne(@Param('id') id: string) {
    const tenant = await this.tenantsService.findTenantById(id);
    return BaseResponse.ok(tenant);
  }

  @Patch(':id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRoles.SUPER_ADMIN)
  @ApiOperation({ summary: 'Update tenant metadata, status, or subscription' })
  async update(@Param('id') id: string, @Body() dto: UpdateTenantRequestDto) {
    const updated = await this.tenantsService.updateTenant(id, dto);
    return BaseResponse.ok(updated, ResponseMessages.UPDATED);
  }

  @Patch(':id/modules/:module')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRoles.SUPER_ADMIN)
  @ApiOperation({ summary: 'Toggle tenant module access (enable or disable)' })
  @ApiQuery({ name: 'enable', type: Boolean, example: true })
  async toggleModule(
    @Param('id') id: string,
    @Param('module') module: AppModulesEnum,
    @Query('enable') enable = true,
  ) {
    const updated = await this.tenantsService.toggleModule(id, module, String(enable) === 'true');
    return BaseResponse.ok(updated, ResponseMessages.UPDATED);
  }

  @Delete(':id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRoles.SUPER_ADMIN)
  @ApiOperation({ summary: 'Deactivate / soft-delete tenant' })
  async remove(@Param('id') id: string) {
    const result = await this.tenantsService.removeTenant(id);
    return BaseResponse.ok(result, ResponseMessages.DELETED);
  }

  @Post('migrate')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRoles.SUPER_ADMIN)
  @ApiOperation({ summary: 'Run pending schema migrations on all active tenants (Super-Admin only)' })
  async migrateAll() {
    const result = await this.tenantsService.migrateAll();
    return BaseResponse.ok(result, ResponseMessages.SUCCESS);
  }
}
