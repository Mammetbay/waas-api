import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { CustomersService } from './customers.service';
import { CreateCustomerRequestDto } from './dto/requests/create-customer-request.dto';
import { UpdateCustomerRequestDto } from './dto/requests/update-customer-request.dto';
import { BaseResponse } from '../_base/response/base.response';
import { ResponseMessages } from '../_common/enums/ResponseMessages.enum';
import { TenantGuard } from '../_common/guard/tenant.guard';

@ApiTags('Tenant Store: Customers')
@UseGuards(TenantGuard)
@Controller('customers')
export class CustomersController {
  constructor(private readonly customersService: CustomersService) {}

  @Post()
  @ApiOperation({ summary: 'Create or upsert customer in current tenant schema' })
  async create(@Body() dto: CreateCustomerRequestDto) {
    const customer = await this.customersService.create(dto);
    return BaseResponse.ok(customer, ResponseMessages.CREATED);
  }

  @Get()
  @ApiOperation({ summary: 'List all customers in current tenant schema' })
  async findAll() {
    const customers = await this.customersService.findAll();
    return BaseResponse.ok(customers);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get customer by ID' })
  async findOne(@Param('id') id: string) {
    const customer = await this.customersService.getById(id);
    return BaseResponse.ok(customer);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update customer in current tenant schema' })
  async update(@Param('id') id: string, @Body() dto: UpdateCustomerRequestDto) {
    const customer = await this.customersService.update(id, dto);
    return BaseResponse.ok(customer, ResponseMessages.UPDATED);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Soft-delete customer' })
  async remove(@Param('id') id: string) {
    const result = await this.customersService.remove(id);
    return BaseResponse.ok(result, ResponseMessages.DELETED);
  }
}
