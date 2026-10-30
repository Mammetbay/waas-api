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
import { ProductsService } from './products.service';
import { CreateProductRequestDto } from './dto/requests/create-product-request.dto';
import { UpdateProductRequestDto } from './dto/requests/update-product-request.dto';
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

@ApiTags('Tenant Store: Products / Artworks / Services')
@UseGuards(TenantGuard, ModuleAccessGuard)
@RequireModule(AppModulesEnum.CATALOG)
@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Post()
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard, TenantAccessGuard)
  @Roles(UserRoles.TENANT_ADMIN, UserRoles.SUPER_ADMIN)
  @ApiOperation({ summary: 'Add a product, artwork, or service item to current tenant schema (Tenant-Admin only)' })
  async create(@Body() dto: CreateProductRequestDto) {
    return BaseResponse.ok(await this.productsService.create(dto), ResponseMessages.CREATED);
  }

  @Get()
  @ApiOperation({ summary: 'List all catalog items for current tenant (Public for storefront visitors)' })
  @ApiQuery({ name: 'categoryId', required: false })
  @ApiQuery({ name: 'isQuoteOnly', required: false, type: Boolean })
  @ApiQuery({ name: 'search', required: false })
  async findAll(
    @Query('categoryId') categoryId?: string,
    @Query('isQuoteOnly') isQuoteOnly?: string,
    @Query('search') search?: string,
  ) {
    const list = await this.productsService.findAllProducts({
      categoryId,
      isQuoteOnly: isQuoteOnly !== undefined ? isQuoteOnly === 'true' : undefined,
      search,
    });
    return BaseResponse.ok(list);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get catalog item details (Public for storefront visitors)' })
  async findOne(@Param('id') id: string) {
    return BaseResponse.ok(await this.productsService.getById(id));
  }

  @Patch(':id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard, TenantAccessGuard)
  @Roles(UserRoles.TENANT_ADMIN, UserRoles.SUPER_ADMIN)
  @ApiOperation({ summary: 'Update catalog item (Tenant-Admin only)' })
  async update(@Param('id') id: string, @Body() dto: UpdateProductRequestDto) {
    return BaseResponse.ok(await this.productsService.update(id, dto), ResponseMessages.UPDATED);
  }

  @Delete(':id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard, TenantAccessGuard)
  @Roles(UserRoles.TENANT_ADMIN, UserRoles.SUPER_ADMIN)
  @ApiOperation({ summary: 'Soft-delete catalog item (Tenant-Admin only)' })
  async remove(@Param('id') id: string) {
    return BaseResponse.ok(await this.productsService.remove(id), ResponseMessages.DELETED);
  }
}
