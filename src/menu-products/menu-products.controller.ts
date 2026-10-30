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
import { MenuProductsService } from './menu-products.service';
import { CreateMenuProductsRequestDto } from './dto/requests/create-menu-products-request.dto';
import { UpdateMenuProductsRequestDto } from './dto/requests/update-menu-products-request.dto';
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

@ApiTags('Tenant Store: Menu Products')
@UseGuards(TenantGuard, ModuleAccessGuard)
@RequireModule(AppModulesEnum.MENUS)
@Controller('menu-products')
export class MenuProductsController {
  constructor(private readonly menuProductsService: MenuProductsService) {}

  @Post()
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard, TenantAccessGuard)
  @Roles(UserRoles.TENANT_ADMIN, UserRoles.SUPER_ADMIN)
  @ApiOperation({ summary: 'Assign product to menu (Tenant-Admin only)' })
  async create(@Body() dto: CreateMenuProductsRequestDto) {
    return BaseResponse.ok(await this.menuProductsService.create(dto), ResponseMessages.CREATED);
  }

  @Get()
  @ApiOperation({ summary: 'List menu-product mappings (Public for visitors)' })
  async findAll() {
    return BaseResponse.ok(await this.menuProductsService.findAll());
  }

  @Get('menu/:menuId')
  @ApiOperation({ summary: 'List products assigned to a specific menu with details (Public for visitors)' })
  async findByMenuId(@Param('menuId') menuId: string) {
    return BaseResponse.ok(await this.menuProductsService.findByMenuId(menuId));
  }

  @Patch(':id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard, TenantAccessGuard)
  @Roles(UserRoles.TENANT_ADMIN, UserRoles.SUPER_ADMIN)
  @ApiOperation({ summary: 'Update product display order in menu (Tenant-Admin only)' })
  async update(@Param('id') id: string, @Body() dto: UpdateMenuProductsRequestDto) {
    return BaseResponse.ok(await this.menuProductsService.update(id, dto), ResponseMessages.UPDATED);
  }

  @Delete(':id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard, TenantAccessGuard)
  @Roles(UserRoles.TENANT_ADMIN, UserRoles.SUPER_ADMIN)
  @ApiOperation({ summary: 'Remove product from menu (Tenant-Admin only)' })
  async remove(@Param('id') id: string) {
    return BaseResponse.ok(await this.menuProductsService.remove(id), ResponseMessages.DELETED);
  }
}
