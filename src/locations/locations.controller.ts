import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { LocationsService } from './locations.service';
import { CreateLocationsRequestDto } from './dto/requests/create-locations.request.dto';
import { UpdateLocationsRequestDto } from './dto/requests/update-locations.request.dto';
import { BaseResponse } from '../_base/response/base.response';
import { ResponseMessages } from '../_common/enums/ResponseMessages.enum';
import { TenantGuard } from '../_common/guard/tenant.guard';
import { ModuleAccessGuard } from '../_common/guard/module-access.guard';
import { JwtAuthGuard } from '../_common/guard/jwt-auth.guard';
import { RolesGuard } from '../_common/guard/roles.guard';
import { TenantAccessGuard } from '../_common/guard/tenant-access.guard';
import { RequireModule } from '../_common/decorators/require-module.decorator';
import { Roles } from '../_common/decorators/roles.decorator';
import { AppModulesEnum } from '../_common/enums/AppModules.enum';
import { UserRoles } from '../_common/enums/UserRoles.enum';

@ApiTags('Tenant Store: Branch Locations')
@UseGuards(TenantGuard, ModuleAccessGuard)
@RequireModule(AppModulesEnum.LOCATIONS)
@Controller('locations')
export class LocationsController {
  constructor(private readonly locationsService: LocationsService) {}

  @Post()
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard, TenantAccessGuard)
  @Roles(UserRoles.TENANT_ADMIN, UserRoles.SUPER_ADMIN)
  @ApiOperation({ summary: 'Create store branch / location (Tenant-Admin only)' })
  async create(@Body() dto: CreateLocationsRequestDto) {
    return BaseResponse.ok(await this.locationsService.create(dto), ResponseMessages.CREATED);
  }

  @Get()
  @ApiOperation({ summary: 'List all store branch locations (Public for visitors)' })
  async findAll() {
    return BaseResponse.ok(await this.locationsService.findAll());
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get single branch location (Public for visitors)' })
  async findOne(@Param('id') id: string) {
    return BaseResponse.ok(await this.locationsService.getById(id));
  }

  @Patch(':id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard, TenantAccessGuard)
  @Roles(UserRoles.TENANT_ADMIN, UserRoles.SUPER_ADMIN)
  @ApiOperation({ summary: 'Update branch location (Tenant-Admin only)' })
  async update(@Param('id') id: string, @Body() dto: UpdateLocationsRequestDto) {
    return BaseResponse.ok(await this.locationsService.update(id, dto), ResponseMessages.UPDATED);
  }

  @Delete(':id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard, TenantAccessGuard)
  @Roles(UserRoles.TENANT_ADMIN, UserRoles.SUPER_ADMIN)
  @ApiOperation({ summary: 'Soft-delete branch location (Tenant-Admin only)' })
  async remove(@Param('id') id: string) {
    return BaseResponse.ok(await this.locationsService.remove(id), ResponseMessages.DELETED);
  }
}
