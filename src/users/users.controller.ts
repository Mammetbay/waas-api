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
import { ResetPasswordRequestDto } from './dto/requests/reset-password-request.dto';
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
  @ApiOperation({ summary: 'Create user (Super-Admin creates any; Tenant-Admin creates staff in their own tenant)' })
  async create(
    @CurrentUser() currentUser: IJwtPayload,
    @Body() dto: CreateUserRequestDto,
  ) {
    if (dto.role === UserRoles.SUPER_ADMIN) {
      throw new ForbiddenException('Süper Admin hesabı arayüz/API üzerinden oluşturulamaz. Yalnızca kod/CLI script ile oluşturulmalıdır.');
    }

    let targetRole = dto.role;
    let targetSubdomain = dto.tenantSubdomain;

    if (currentUser.role === UserRoles.TENANT_ADMIN) {
      targetRole = UserRoles.STAFF;
      targetSubdomain = currentUser.tenantSubdomain;
    }

    const user = await this.usersService.createWithPassword({
      fullName: dto.fullName,
      email: dto.email,
      password: dto.password,
      role: targetRole,
      tenantSubdomain: targetSubdomain,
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
  @ApiOperation({ summary: 'Get user by ID (Scoped to own tenant for Tenant-Admin)' })
  async findOne(
    @CurrentUser() currentUser: IJwtPayload,
    @Param('id') id: string,
  ) {
    const user = await this.usersService.findUserForActor(currentUser, id);
    return BaseResponse.ok(user);
  }

  @Patch(':id')
  @Roles(UserRoles.SUPER_ADMIN, UserRoles.TENANT_ADMIN)
  @ApiOperation({ summary: 'Update user profile (Scoped to own tenant; cannot change role or tenant)' })
  async update(
    @CurrentUser() currentUser: IJwtPayload,
    @Param('id') id: string,
    @Body() dto: UpdateUserRequestDto,
  ) {
    const target = await this.usersService.findUserForActor(currentUser, id);

    if (currentUser.role === UserRoles.TENANT_ADMIN) {
      const isSelf = currentUser.sub === target.id;

      if (!isSelf && target.role !== UserRoles.STAFF) {
        throw new ForbiddenException(
          'Tenant-Admin başka bir yönetici veya süper admin hesabını güncelleyemez.',
        );
      }

      if (dto.role && dto.role !== target.role) {
        throw new ForbiddenException('Tenant-Admin kullanıcı rollerini değiştiremez.');
      }
      if (dto.tenantSubdomain && dto.tenantSubdomain !== target.tenantSubdomain) {
        throw new ForbiddenException('Tenant-Admin kullanıcının tenantını değiştiremez.');
      }

      if (isSelf && dto.status && dto.status !== target.status) {
        throw new ForbiddenException('Kendi hesap durumunuzu (status) değiştiremezsiniz.');
      }
    }

    if (dto.role === UserRoles.SUPER_ADMIN) {
      throw new ForbiddenException('Kullanıcı rolü Süper Admin olarak değiştirilemez.');
    }

    const updated = await this.usersService.update(id, dto);
    return BaseResponse.ok(updated, ResponseMessages.UPDATED);
  }

  @Post(':id/reset-password')
  @Roles(UserRoles.SUPER_ADMIN, UserRoles.TENANT_ADMIN)
  @ApiOperation({ summary: 'Reset staff password (Super-Admin or Tenant-Admin for their own staff)' })
  async resetPassword(
    @CurrentUser() currentUser: IJwtPayload,
    @Param('id') id: string,
    @Body() dto: ResetPasswordRequestDto,
  ) {
    const target = await this.usersService.findUserForActor(currentUser, id);

    if (currentUser.role === UserRoles.TENANT_ADMIN && target.role !== UserRoles.STAFF) {
      throw new ForbiddenException('Tenant-Admin yalnızca kendi çalışanlarının (STAFF) şifresini sıfırlayabilir.');
    }

    await this.usersService.resetStaffPassword(id, dto.newPassword);
    return BaseResponse.ok({ success: true }, ResponseMessages.UPDATED);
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
