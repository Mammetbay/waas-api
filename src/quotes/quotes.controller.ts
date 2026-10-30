import { Body, Controller, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { QuotesService } from './quotes.service';
import { CreateQuoteRequestDto } from './dto/requests/create-quote-request.dto';
import { ReplyQuoteRequestDto } from './dto/requests/reply-quote-request.dto';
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

@ApiTags('Tenant Store: Custom Quotes (Painter / Artist / Custom Pricing)')
@UseGuards(TenantGuard, ModuleAccessGuard)
@RequireModule(AppModulesEnum.QUOTES)
@Controller('quotes')
export class QuotesController {
  constructor(private readonly quotesService: QuotesService) {}

  @Post()
  @ApiOperation({ summary: 'Submit a custom price/artwork quote request (Public for customers)' })
  async create(@Body() dto: CreateQuoteRequestDto) {
    return BaseResponse.ok(await this.quotesService.createQuote(dto), ResponseMessages.CREATED);
  }

  @Get()
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard, TenantAccessGuard)
  @Roles(UserRoles.TENANT_ADMIN, UserRoles.SUPER_ADMIN)
  @ApiOperation({ summary: 'List all quote requests for current tenant (Tenant-Admin only)' })
  async findAll() {
    return BaseResponse.ok(await this.quotesService.findAll());
  }

  @Get(':id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard, TenantAccessGuard)
  @Roles(UserRoles.TENANT_ADMIN, UserRoles.SUPER_ADMIN)
  @ApiOperation({ summary: 'Get quote request details by ID (Tenant-Admin only)' })
  async findOne(@Param('id') id: string) {
    return BaseResponse.ok(await this.quotesService.getById(id));
  }

  @Patch(':id/reply')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard, TenantAccessGuard)
  @Roles(UserRoles.TENANT_ADMIN, UserRoles.SUPER_ADMIN)
  @ApiOperation({ summary: 'Set custom price offer and reply to customer quote (Tenant-Admin only)' })
  async reply(@Param('id') id: string, @Body() dto: ReplyQuoteRequestDto) {
    return BaseResponse.ok(await this.quotesService.replyToQuote(id, dto), ResponseMessages.UPDATED);
  }
}
