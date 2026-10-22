import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { TenantApplicationsService } from './tenant-applications.service';
import { CreateTenantApplicationRequestDto } from './dto/requests/create-tenant-application-request.dto';
import { ApproveTenantApplicationRequestDto } from './dto/requests/approve-tenant-application-request.dto';
import { BaseResponse } from '../_base/response/base.response';
import { ResponseMessages } from '../_common/enums/ResponseMessages.enum';
import { JwtAuthGuard } from '../_common/guard/jwt-auth.guard';
import { RolesGuard } from '../_common/guard/roles.guard';
import { Roles } from '../_common/decorators/roles.decorator';
import { UserRoles } from '../_common/enums/UserRoles.enum';
import { ApplicationStatus } from './enums/application-status.enum';

@ApiTags('Platform: Tenant Onboarding Applications (Public & Super-Admin)')
@Controller('tenant-applications')
export class TenantApplicationsController {
  constructor(private readonly applicationsService: TenantApplicationsService) {}

  @Post()
  @ApiOperation({
    summary: 'Submit new store onboarding application (Public for prospective clients)',
  })
  async submit(@Body() dto: CreateTenantApplicationRequestDto) {
    const result = await this.applicationsService.createApplication(dto);
    return BaseResponse.ok(result, ResponseMessages.CREATED);
  }

  @Get()
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRoles.SUPER_ADMIN)
  @ApiOperation({ summary: 'List all store applications (Super-Admin only)' })
  @ApiQuery({ name: 'status', enum: ApplicationStatus, required: false })
  async findAll(@Query('status') status?: ApplicationStatus) {
    const list = await this.applicationsService.findAll(status);
    return BaseResponse.ok(list);
  }

  @Get(':id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRoles.SUPER_ADMIN)
  @ApiOperation({ summary: 'Get application details (Super-Admin only)' })
  async findOne(@Param('id') id: string) {
    const app = await this.applicationsService.findById(id);
    return BaseResponse.ok(app);
  }

  @Post(':id/approve')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRoles.SUPER_ADMIN)
  @ApiOperation({
    summary: 'Approve application, auto-provision isolated schema and create initial admin user',
  })
  async approve(
    @Param('id') id: string,
    @Body() dto: ApproveTenantApplicationRequestDto,
  ) {
    const result = await this.applicationsService.approve(id, dto);
    return BaseResponse.ok(result, ResponseMessages.SUCCESS);
  }

  @Post(':id/reject')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRoles.SUPER_ADMIN)
  @ApiOperation({ summary: 'Reject application with optional admin note (Super-Admin only)' })
  async reject(
    @Param('id') id: string,
    @Body('adminNotes') adminNotes?: string,
  ) {
    const result = await this.applicationsService.reject(id, adminNotes);
    return BaseResponse.ok(result, ResponseMessages.SUCCESS);
  }
}
