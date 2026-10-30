import { Body, Controller, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { OrdersService } from './orders.service';
import { CreateOrdersRequestDto } from './dto/requests/create-orders-request.dto';
import { UpdateOrdersRequestDto } from './dto/requests/update-orders-request.dto';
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

@ApiTags('Tenant Store: Orders (E-Commerce)')
@UseGuards(TenantGuard, ModuleAccessGuard)
@RequireModule(AppModulesEnum.ORDERS)
@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post()
  @ApiOperation({ summary: 'Place a customer order (Public for buyers, auto-upserts customer by phone)' })
  async create(@Body() dto: CreateOrdersRequestDto) {
    return BaseResponse.ok(await this.ordersService.createOrder(dto), ResponseMessages.CREATED);
  }

  @Get()
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard, TenantAccessGuard)
  @Roles(UserRoles.TENANT_ADMIN, UserRoles.SUPER_ADMIN)
  @ApiOperation({ summary: 'List all orders for current tenant (Tenant-Admin only)' })
  async findAll() {
    return BaseResponse.ok(await this.ordersService.findAll());
  }

  @Get(':id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard, TenantAccessGuard)
  @Roles(UserRoles.TENANT_ADMIN, UserRoles.SUPER_ADMIN)
  @ApiOperation({ summary: 'Get order details with line items (Tenant-Admin only)' })
  async findOne(@Param('id') id: string) {
    return BaseResponse.ok(await this.ordersService.getOrderWithItems(id));
  }

  @Patch(':id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard, TenantAccessGuard)
  @Roles(UserRoles.TENANT_ADMIN, UserRoles.SUPER_ADMIN)
  @ApiOperation({ summary: 'Update order status or notes (Tenant-Admin only)' })
  async update(@Param('id') id: string, @Body() dto: UpdateOrdersRequestDto) {
    return BaseResponse.ok(await this.ordersService.updateOrder(id, dto), ResponseMessages.UPDATED);
  }
}
