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
import { MenusService } from './menus.service';
import { CreateMenusRequestDto } from './dto/requests/create-menus-request.dto';
import { UpdateMenusRequestDto } from './dto/requests/update-menus-request.dto';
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

@ApiTags('Tenant Store: Menus')
@UseGuards(TenantGuard, ModuleAccessGuard)
@RequireModule(AppModulesEnum.MENUS)
@Controller('menus')
export class MenusController {
  constructor(private readonly menusService: MenusService) {}

  @Post()
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard, TenantAccessGuard)
  @Roles(UserRoles.TENANT_ADMIN, UserRoles.SUPER_ADMIN)
  @ApiOperation({ summary: 'Create a menu collection (Tenant-Admin only)' })
  async create(@Body() dto: CreateMenusRequestDto) {
    return BaseResponse.ok(await this.menusService.create(dto), ResponseMessages.CREATED);
  }

  @Get()
  @ApiOperation({ summary: 'List all menus (Public for visitors)' })
  async findAll() {
    return BaseResponse.ok(await this.menusService.findAll());
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get single menu by ID (Public for visitors)' })
  async findOne(@Param('id') id: string) {
    return BaseResponse.ok(await this.menusService.getById(id));
  }

  @Patch(':id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard, TenantAccessGuard)
  @Roles(UserRoles.TENANT_ADMIN, UserRoles.SUPER_ADMIN)
  @ApiOperation({ summary: 'Update menu (Tenant-Admin only)' })
  async update(@Param('id') id: string, @Body() dto: UpdateMenusRequestDto) {
    return BaseResponse.ok(await this.menusService.update(id, dto), ResponseMessages.UPDATED);
  }

  @Delete(':id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard, TenantAccessGuard)
  @Roles(UserRoles.TENANT_ADMIN, UserRoles.SUPER_ADMIN)
  @ApiOperation({ summary: 'Soft-delete menu (Tenant-Admin only)' })
  async remove(@Param('id') id: string) {
    return BaseResponse.ok(await this.menusService.remove(id), ResponseMessages.DELETED);
  }
}
