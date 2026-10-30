import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CustomersService } from './customers.service';
import { CreateCustomerRequestDto } from './dto/requests/create-customer-request.dto';
import { UpdateCustomerRequestDto } from './dto/requests/update-customer-request.dto';
import { BaseResponse } from '../_base/response/base.response';
import { ResponseMessages } from '../_common/enums/ResponseMessages.enum';
import { TenantGuard } from '../_common/guard/tenant.guard';
import { JwtAuthGuard } from '../_common/guard/jwt-auth.guard';
import { RolesGuard } from '../_common/guard/roles.guard';
import { TenantAccessGuard } from '../_common/guard/tenant-access.guard';
import { Roles } from '../_common/decorators/roles.decorator';
import { UserRoles } from '../_common/enums/UserRoles.enum';

@ApiTags('Tenant Store: Customers')
@ApiBearerAuth()
@UseGuards(TenantGuard, JwtAuthGuard, RolesGuard, TenantAccessGuard)
@Roles(UserRoles.TENANT_ADMIN, UserRoles.SUPER_ADMIN, UserRoles.STAFF)
@Controller('customers')
export class CustomersController {
  constructor(private readonly customersService: CustomersService) {}

  @Post()
  @ApiOperation({ summary: 'Create or upsert customer in current tenant schema (Admin/Staff only)' })
  async create(@Body() dto: CreateCustomerRequestDto) {
    const customer = await this.customersService.create(dto);
    return BaseResponse.ok(customer, ResponseMessages.CREATED);
  }

  @Get()
  @ApiOperation({ summary: 'List all customers in current tenant schema (Admin/Staff only)' })
  async findAll() {
    const customers = await this.customersService.findAll();
    return BaseResponse.ok(customers);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get customer by ID (Admin/Staff only)' })
  async findOne(@Param('id') id: string) {
    const customer = await this.customersService.getById(id);
    return BaseResponse.ok(customer);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update customer in current tenant schema (Admin/Staff only)' })
  async update(@Param('id') id: string, @Body() dto: UpdateCustomerRequestDto) {
    const customer = await this.customersService.update(id, dto);
    return BaseResponse.ok(customer, ResponseMessages.UPDATED);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Soft-delete customer (Admin/Staff only)' })
  async remove(@Param('id') id: string) {
    const result = await this.customersService.remove(id);
    return BaseResponse.ok(result, ResponseMessages.DELETED);
  }
}
