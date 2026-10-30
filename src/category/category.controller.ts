import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CategoryService } from './category.service';
import { CreateCategoryRequestDto } from './dto/requests/create-category-request.dto';
import { UpdateCategoryRequestDto } from './dto/requests/update-category-request.dto';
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

@ApiTags('Tenant Store: Categories')
@UseGuards(TenantGuard, ModuleAccessGuard)
@RequireModule(AppModulesEnum.CATALOG)
@Controller('category')
export class CategoryController {
  constructor(private readonly categoryService: CategoryService) {}

  @Post()
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard, TenantAccessGuard)
  @Roles(UserRoles.TENANT_ADMIN, UserRoles.SUPER_ADMIN)
  @ApiOperation({ summary: 'Create category in current tenant schema (Tenant-Admin only)' })
  async create(@Body() dto: CreateCategoryRequestDto) {
    return BaseResponse.ok(await this.categoryService.create(dto), ResponseMessages.CREATED);
  }

  @Get()
  @ApiOperation({ summary: 'List categories in current tenant schema (Public for storefront visitors)' })
  async findAll() {
    return BaseResponse.ok(await this.categoryService.findAll());
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get category by ID (Public for storefront visitors)' })
  async findOne(@Param('id') id: string) {
    return BaseResponse.ok(await this.categoryService.getById(id));
  }

  @Patch(':id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard, TenantAccessGuard)
  @Roles(UserRoles.TENANT_ADMIN, UserRoles.SUPER_ADMIN)
  @ApiOperation({ summary: 'Update category (Tenant-Admin only)' })
  async update(@Param('id') id: string, @Body() dto: UpdateCategoryRequestDto) {
    return BaseResponse.ok(await this.categoryService.update(id, dto), ResponseMessages.UPDATED);
  }

  @Delete(':id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard, TenantAccessGuard)
  @Roles(UserRoles.TENANT_ADMIN, UserRoles.SUPER_ADMIN)
  @ApiOperation({ summary: 'Soft-delete category (Tenant-Admin only)' })
  async remove(@Param('id') id: string) {
    return BaseResponse.ok(await this.categoryService.remove(id), ResponseMessages.DELETED);
  }
}
