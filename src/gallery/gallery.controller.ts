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
import { GalleryService } from './gallery.service';
import { CreateGalleryRequestDto } from './dto/requests/create-gallery-request.dto';
import { UpdateGalleryRequestDto } from './dto/requests/update-gallery-request.dto';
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

@ApiTags('Tenant Store: Gallery & Portfolio (GALLERY)')
@UseGuards(TenantGuard, ModuleAccessGuard)
@RequireModule(AppModulesEnum.GALLERY)
@Controller('gallery')
export class GalleryController {
  constructor(private readonly galleryService: GalleryService) {}

  @Post()
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard, TenantAccessGuard)
  @Roles(UserRoles.TENANT_ADMIN, UserRoles.SUPER_ADMIN)
  @ApiOperation({ summary: 'Add a new artwork / gallery item (Tenant-Admin only)' })
  async create(@Body() dto: CreateGalleryRequestDto) {
    const item = await this.galleryService.create(dto);
    return BaseResponse.ok(item, ResponseMessages.CREATED);
  }

  @Get()
  @ApiOperation({ summary: 'List gallery items (Public for storefront visitors)' })
  @ApiQuery({ name: 'category', required: false, example: 'Oil Painting' })
  @ApiQuery({ name: 'tag', required: false, example: 'landscape' })
  @ApiQuery({ name: 'isFeatured', required: false, type: Boolean, example: true })
  async findAll(
    @Query('category') category?: string,
    @Query('tag') tag?: string,
    @Query('isFeatured') isFeatured?: string,
  ) {
    const filter = {
      category,
      tag,
      isFeatured: isFeatured !== undefined ? isFeatured === 'true' : undefined,
    };
    const items = await this.galleryService.findAllFiltered(filter);
    return BaseResponse.ok(items);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get single gallery item (Public)' })
  async findOne(@Param('id') id: string) {
    const item = await this.galleryService.getById(id);
    return BaseResponse.ok(item);
  }

  @Patch(':id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard, TenantAccessGuard)
  @Roles(UserRoles.TENANT_ADMIN, UserRoles.SUPER_ADMIN)
  @ApiOperation({ summary: 'Update gallery item (Tenant-Admin only)' })
  async update(@Param('id') id: string, @Body() dto: UpdateGalleryRequestDto) {
    const updated = await this.galleryService.update(id, dto);
    return BaseResponse.ok(updated, ResponseMessages.UPDATED);
  }

  @Delete(':id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard, TenantAccessGuard)
  @Roles(UserRoles.TENANT_ADMIN, UserRoles.SUPER_ADMIN)
  @ApiOperation({ summary: 'Soft-delete gallery item (Tenant-Admin only)' })
  async remove(@Param('id') id: string) {
    const result = await this.galleryService.remove(id);
    return BaseResponse.ok(result, ResponseMessages.DELETED);
  }
}
