import {
  Body,
  Controller,
  Delete,
  ForbiddenException,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { UsersService } from './users.service';
import { CreateUserRequestDto } from './dto/requests/create-user-request.dto';
import { UpdateUserRequestDto } from './dto/requests/update-user-request.dto';
import { UpdateUserRoleRequestDto } from './dto/requests/update-user-role-request.dto';
import { BaseResponse } from '../_base/response/base.response';
import { ResponseMessages } from '../_common/enums/ResponseMessages.enum';
import { JwtAuthGuard } from '../_common/guard/jwt-auth.guard';
import { RolesGuard } from '../_common/guard/roles.guard';
import { Roles } from '../_common/decorators/roles.decorator';
import { CurrentUser } from '../_common/decorators/current-user.decorator';
import { UserRoles } from '../_common/enums/UserRoles.enum';
import { IJwtPayload } from '../_common/interfaces/payload.interface';

@ApiTags('Platform Super-Admin & Tenant: Users (public.users)')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  @Roles(UserRoles.SUPER_ADMIN, UserRoles.TENANT_ADMIN)
  @ApiOperation({ summary: 'Create user (Super-Admin creates any; Tenant-Admin creates staff)' })
  async create(
    @CurrentUser() currentUser: IJwtPayload,
    @Body() dto: CreateUserRequestDto,
  ) {
    if (dto.role === UserRoles.SUPER_ADMIN) {
      throw new ForbiddenException('Süper Admin hesabı arayüz/API üzerinden oluşturulamaz. Yalnızca kod/CLI script ile oluşturulmalıdır.');
    }

    if (currentUser.role === UserRoles.TENANT_ADMIN) {
      dto.tenantSubdomain = currentUser.tenantSubdomain;
    }

    const user = await this.usersService.createWithPassword({
      fullName: dto.fullName,
      email: dto.email,
      password: dto.password,
      role: dto.role,
      tenantSubdomain: dto.tenantSubdomain,
    });

    return BaseResponse.ok(user, ResponseMessages.CREATED);
  }

  @Get()
  @Roles(UserRoles.SUPER_ADMIN, UserRoles.TENANT_ADMIN)
  @ApiOperation({ summary: 'List users (Super-Admin sees all; Tenant-Admin sees tenant users)' })
  async findAll(@CurrentUser() currentUser: IJwtPayload) {
    if (currentUser.role === UserRoles.TENANT_ADMIN && currentUser.tenantSubdomain) {
      const list = await this.usersService.findBySubdomain(currentUser.tenantSubdomain);
      return BaseResponse.ok(list);
    }
    const list = await this.usersService.findAll();
    return BaseResponse.ok(list);
  }

  @Get(':id')
  @Roles(UserRoles.SUPER_ADMIN, UserRoles.TENANT_ADMIN)
  @ApiOperation({ summary: 'Get user by ID' })
  async findOne(@Param('id') id: string) {
    const user = await this.usersService.findById(id);
    return BaseResponse.ok(user);
  }

  @Patch(':id')
  @Roles(UserRoles.SUPER_ADMIN, UserRoles.TENANT_ADMIN)
  @ApiOperation({ summary: 'Update user profile' })
  async update(
    @CurrentUser() currentUser: IJwtPayload,
    @Param('id') id: string,
    @Body() dto: UpdateUserRequestDto,
  ) {
    if (dto.role === UserRoles.SUPER_ADMIN) {
      throw new ForbiddenException('Kullanıcı rolü Süper Admin olarak değiştirilemez.');
    }

    if (currentUser.role === UserRoles.TENANT_ADMIN) {
      if (dto.tenantSubdomain && dto.tenantSubdomain !== currentUser.tenantSubdomain) {
        throw new ForbiddenException(ResponseMessages.FORBIDDEN);
      }
    }
    const updated = await this.usersService.update(id, dto);
    return BaseResponse.ok(updated, ResponseMessages.UPDATED);
  }

  @Patch(':id/role')
  @Roles(UserRoles.SUPER_ADMIN)
  @ApiOperation({ summary: 'Update user role (Super-Admin only)' })
  async updateRole(@Param('id') id: string, @Body() dto: UpdateUserRoleRequestDto) {
    if (dto.role === UserRoles.SUPER_ADMIN) {
      throw new ForbiddenException('Kullanıcı rolü Süper Admin olarak değiştirilemez.');
    }
    const updated = await this.usersService.updateRole(id, dto);
    return BaseResponse.ok(updated, ResponseMessages.UPDATED);
  }

  @Delete(':id')
  @Roles(UserRoles.SUPER_ADMIN)
  @ApiOperation({ summary: 'Deactivate / soft-delete user (Super-Admin only)' })
  async remove(@Param('id') id: string) {
    const result = await this.usersService.remove(id);
    return BaseResponse.ok(result, ResponseMessages.DELETED);
  }
}
