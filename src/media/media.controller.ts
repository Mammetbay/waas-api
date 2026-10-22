import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiConsumes, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { FastifyRequest } from 'fastify';
import { MediaService } from './media.service';
import { BaseResponse } from '../_base/response/base.response';
import { ResponseMessages } from '../_common/enums/ResponseMessages.enum';
import { TenantGuard } from '../_common/guard/tenant.guard';

@ApiTags('Tenant Store: Media Storage (MinIO)')
@UseGuards(TenantGuard)
@Controller('media')
export class MediaController {
  constructor(private readonly mediaService: MediaService) {}

  @Post('upload')
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Upload file directly to MinIO under tenant prefix' })
  @ApiQuery({ name: 'folder', required: false, description: 'products, storefront, gallery, etc.' })
  @ApiQuery({ name: 'entityType', required: false })
  @ApiQuery({ name: 'entityId', required: false })
  async upload(
    @Req() req: FastifyRequest,
    @Query('folder') folder?: string,
    @Query('entityType') entityType?: string,
    @Query('entityId') entityId?: string,
  ) {
    const fileData = await (req as any).file();
    if (!fileData) {
      throw new BadRequestException('No file provided in multipart request');
    }

    const buffer = await fileData.toBuffer();
    const result = await this.mediaService.uploadFile(
      {
        buffer,
        originalname: fileData.filename,
        mimetype: fileData.mimetype,
        size: buffer.length,
      },
      folder || 'products',
      entityType,
      entityId,
    );

    return BaseResponse.ok(result, ResponseMessages.CREATED);
  }

  @Post('presigned-upload-url')
  @ApiOperation({ summary: 'Generate a presigned upload URL for direct browser-to-MinIO upload' })
  async getPresignedUploadUrl(
    @Body('filename') filename: string,
    @Body('folder') folder?: string,
  ) {
    if (!filename) {
      throw new BadRequestException('filename is required');
    }
    const result = await this.mediaService.getPresignedUploadUrl(filename, folder || 'products');
    return BaseResponse.ok(result);
  }

  @Get()
  @ApiOperation({ summary: 'List all media files for current tenant' })
  async findAll() {
    const list = await this.mediaService.findAll();
    return BaseResponse.ok(list);
  }

  @Get('entity/:entityType/:entityId')
  @ApiOperation({ summary: 'Get media files attached to a specific entity (e.g. product, quote)' })
  async findByEntity(
    @Param('entityType') entityType: string,
    @Param('entityId') entityId: string,
  ) {
    const list = await this.mediaService.findByEntity(entityType, entityId);
    return BaseResponse.ok(list);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get single media file with presigned URL' })
  async findOne(@Param('id') id: string) {
    const media = await this.mediaService.getById(id);
    return BaseResponse.ok(media);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Soft-delete media record and remove object from MinIO' })
  async remove(@Param('id') id: string) {
    const result = await this.mediaService.removeMedia(id);
    return BaseResponse.ok(result, ResponseMessages.DELETED);
  }
}
