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
import { DiscountsService } from './discounts.service';
import { CreateDiscountsRequestDto } from './dto/requests/create-discounts-request.dto';
import { UpdateDiscountsRequestDto } from './dto/requests/update-discounts-request.dto';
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

@ApiTags('Tenant Store: Discounts & Coupons')
@UseGuards(TenantGuard, ModuleAccessGuard)
@RequireModule(AppModulesEnum.DISCOUNTS)
@Controller('discounts')
export class DiscountsController {
  constructor(private readonly discountsService: DiscountsService) {}

  @Get('validate/:code')
  @ApiOperation({ summary: 'Validate a coupon code and calculate discount (Public for checkout shoppers)' })
  @ApiQuery({ name: 'cartTotal', required: false, type: Number, example: 100 })
  async validate(
    @Param('code') code: string,
    @Query('cartTotal') cartTotal?: number,
  ) {
    const result = await this.discountsService.validateCoupon(code, Number(cartTotal || 0));
    return BaseResponse.ok(result);
  }

  @Post()
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard, TenantAccessGuard)
  @Roles(UserRoles.TENANT_ADMIN, UserRoles.SUPER_ADMIN)
  @ApiOperation({ summary: 'Create a discount coupon in current tenant schema (Tenant-Admin only)' })
  async create(@Body() dto: CreateDiscountsRequestDto) {
    return BaseResponse.ok(await this.discountsService.create(dto), ResponseMessages.CREATED);
  }

  @Get()
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard, TenantAccessGuard)
  @Roles(UserRoles.TENANT_ADMIN, UserRoles.SUPER_ADMIN)
  @ApiOperation({ summary: 'List all discount coupons for current tenant (Tenant-Admin only)' })
  async findAll() {
    return BaseResponse.ok(await this.discountsService.findAll());
  }

  @Get(':id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard, TenantAccessGuard)
  @Roles(UserRoles.TENANT_ADMIN, UserRoles.SUPER_ADMIN)
  @ApiOperation({ summary: 'Get discount coupon by ID (Tenant-Admin only)' })
  async findOne(@Param('id') id: string) {
    return BaseResponse.ok(await this.discountsService.getById(id));
  }

  @Patch(':id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard, TenantAccessGuard)
  @Roles(UserRoles.TENANT_ADMIN, UserRoles.SUPER_ADMIN)
  @ApiOperation({ summary: 'Update discount coupon (Tenant-Admin only)' })
  async update(@Param('id') id: string, @Body() dto: UpdateDiscountsRequestDto) {
    return BaseResponse.ok(await this.discountsService.update(id, dto), ResponseMessages.UPDATED);
  }

  @Delete(':id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard, TenantAccessGuard)
  @Roles(UserRoles.TENANT_ADMIN, UserRoles.SUPER_ADMIN)
  @ApiOperation({ summary: 'Soft-delete discount coupon (Tenant-Admin only)' })
  async remove(@Param('id') id: string) {
    return BaseResponse.ok(await this.discountsService.remove(id), ResponseMessages.DELETED);
  }
}
