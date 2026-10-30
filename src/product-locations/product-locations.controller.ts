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
import { ProductLocationsService } from './product-locations.service';
import { CreateProductLocationsRequestDto } from './dto/requests/create-product-locations-request.dto';
import { UpdateProductLocationsRequestDto } from './dto/requests/update-product-locations-request.dto';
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

@ApiTags('Tenant Store: Product Locations Stock')
@UseGuards(TenantGuard, ModuleAccessGuard)
@RequireModule(AppModulesEnum.LOCATIONS)
@Controller('product-locations')
export class ProductLocationsController {
  constructor(private readonly productLocationsService: ProductLocationsService) {}

  @Post()
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard, TenantAccessGuard)
  @Roles(UserRoles.TENANT_ADMIN, UserRoles.SUPER_ADMIN)
  @ApiOperation({ summary: 'Assign stock for a product at a branch location (Tenant-Admin only)' })
  async create(@Body() dto: CreateProductLocationsRequestDto) {
    return BaseResponse.ok(
      await this.productLocationsService.create(dto),
      ResponseMessages.CREATED,
    );
  }

  @Get()
  @ApiOperation({ summary: 'List all product-location stock records (Public for visitors)' })
  async findAll() {
    return BaseResponse.ok(await this.productLocationsService.findAll());
  }

  @Get('product/:productId')
  @ApiOperation({ summary: 'Get stock availability across all branches for a product (Public for visitors)' })
  async findByProduct(@Param('productId') productId: string) {
    return BaseResponse.ok(await this.productLocationsService.findByProduct(productId));
  }

  @Get('location/:locationId')
  @ApiOperation({ summary: 'Get inventory of all products at a specific branch (Public for visitors)' })
  async findByLocation(@Param('locationId') locationId: string) {
    return BaseResponse.ok(await this.productLocationsService.findByLocation(locationId));
  }

  @Patch(':id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard, TenantAccessGuard)
  @Roles(UserRoles.TENANT_ADMIN, UserRoles.SUPER_ADMIN)
  @ApiOperation({ summary: 'Update stock quantity at a branch (Tenant-Admin only)' })
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateProductLocationsRequestDto,
  ) {
    return BaseResponse.ok(
      await this.productLocationsService.updateStock(id, dto),
      ResponseMessages.UPDATED,
    );
  }

  @Delete(':id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard, TenantAccessGuard)
  @Roles(UserRoles.TENANT_ADMIN, UserRoles.SUPER_ADMIN)
  @ApiOperation({ summary: 'Remove stock record (Tenant-Admin only)' })
  async remove(@Param('id') id: string) {
    return BaseResponse.ok(
      await this.productLocationsService.remove(id),
      ResponseMessages.DELETED,
    );
  }
}
