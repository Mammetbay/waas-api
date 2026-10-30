import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
  OnModuleInit,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DataSource } from 'typeorm';
import { Client as MinioClient } from 'minio';
import { randomUUID } from 'crypto';
import * as path from 'path';
import { BaseTenantRepository } from '../_base/repository/base-tenant.repository';
import { TenantContextService } from '../_tenancy/tenant-context.service';
import { MediaEntity } from './media.entity';
import { MediaResponseDto } from './dto/responses/media-response.dto';
import { ResponseMessages } from '../_common/enums/ResponseMessages.enum';
const ALLOWED_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'application/pdf',
];

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

export function detectMimeTypeFromMagicBytes(buffer: Buffer): string | null {
  if (!buffer || buffer.length < 3) return null;

  // JPEG: FF D8 FF
  if (
    buffer.length >= 3 &&
    buffer[0] === 0xff &&
    buffer[1] === 0xd8 &&
    buffer[2] === 0xff
  ) {
    return 'image/jpeg';
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer.length >= 8 &&
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return 'image/png';
  }

  // GIF: GIF87a or GIF89a
  if (buffer.length >= 6) {
    const header = buffer.toString('ascii', 0, 6);
    if (header === 'GIF87a' || header === 'GIF89a') {
      return 'image/gif';
    }
  }

  // WEBP: RIFF .... WEBP
  if (
    buffer.length >= 12 &&
    buffer.toString('ascii', 0, 4) === 'RIFF' &&
    buffer.toString('ascii', 8, 12) === 'WEBP'
  ) {
    return 'image/webp';
  }

  // PDF: %PDF-
  if (buffer.length >= 5 && buffer.toString('ascii', 0, 5) === '%PDF-') {
    return 'application/pdf';
  }

  return null;
}

@Injectable()
export class MediaService extends BaseTenantRepository<MediaEntity> implements OnModuleInit {
  private readonly logger = new Logger(MediaService.name);
  private readonly minioClient: MinioClient;
  private readonly bucketName: string;

  constructor(
    dataSource: DataSource,
    tenantContext: TenantContextService,
    private readonly configService: ConfigService,
  ) {
    super(dataSource, tenantContext, 'media');

    this.bucketName = this.configService.get<string>('MINIO_BUCKET', 'platform-media');
    this.minioClient = new MinioClient({
      endPoint: this.configService.get<string>('MINIO_ENDPOINT', 'localhost'),
      port: Number(this.configService.get<number>('MINIO_PORT', 9000)),
      useSSL: this.configService.get<string>('MINIO_USE_SSL', 'false') === 'true',
      accessKey: this.configService.get<string>('MINIO_ACCESS_KEY', 'minioadmin'),
      secretKey: this.configService.get<string>('MINIO_SECRET_KEY', 'minioadmin'),
    });
  }

  async onModuleInit(): Promise<void> {
    try {
      await this.ensureBucketExists();
    } catch (error: any) {
      this.logger.warn(`MinIO bucket init deferred (storage server may be offline): ${error?.message || error}`);
    }
  }

  /**
   * Ensures the platform-media bucket exists.
   */
  async ensureBucketExists(): Promise<void> {
    const exists = await this.minioClient.bucketExists(this.bucketName);
    if (!exists) {
      await this.minioClient.makeBucket(this.bucketName);
      this.logger.log(`Created MinIO bucket: ${this.bucketName}`);
    }
  }

  /**
   * Uploads file buffer directly to MinIO with tenant isolation prefix:
   * tenant_<subdomain>/<folder>/<uuid>.<ext>
   */
  async uploadFile(
    file: { buffer: Buffer; originalname: string; mimetype: string; size: number },
    folder = 'products',
    entityType?: string,
    entityId?: string,
  ): Promise<MediaResponseDto> {
    const subdomain = this.tenantContext.getSubdomain();
    if (!subdomain) {
      throw new BadRequestException(ResponseMessages.TENANT_CONTEXT_MISSING);
    }

    if (!file.buffer || file.buffer.length === 0) {
      throw new BadRequestException('Dosya içeriği boş olamaz.');
    }

    if (file.size > MAX_FILE_SIZE || file.buffer.length > MAX_FILE_SIZE) {
      throw new BadRequestException('Dosya boyutu 10MB sınırını aşamaz.');
    }

    const declaredMime = (file.mimetype || '').toLowerCase().trim();
    const normalizedDeclared = declaredMime === 'image/jpg' ? 'image/jpeg' : declaredMime;

    if (!ALLOWED_MIME_TYPES.includes(normalizedDeclared)) {
      throw new BadRequestException(
        `Desteklenmeyen dosya türü: ${file.mimetype}. İzin verilen türler: ${ALLOWED_MIME_TYPES.join(', ')}`,
      );
    }

    const detectedMime = detectMimeTypeFromMagicBytes(file.buffer);
    if (!detectedMime || detectedMime !== normalizedDeclared) {
      throw new BadRequestException('Dosya içeriği bildirilen mime türü ile eşleşmiyor veya dosya bozuk.');
    }

    const MIME_EXTENSIONS: Record<string, string> = {
      'image/jpeg': '.jpg',
      'image/png': '.png',
      'image/webp': '.webp',
      'image/gif': '.gif',
      'application/pdf': '.pdf',
    };
    const ext = MIME_EXTENSIONS[detectedMime] ?? '';
    const fileKey = `tenant_${subdomain}/${folder}/${randomUUID()}${ext}`;

    await this.minioClient.putObject(
      this.bucketName,
      fileKey,
      file.buffer,
      file.size,
      { 'Content-Type': detectedMime },
    );

    const media = await this.insertRow({
      file_key: fileKey,
      original_name: file.originalname,
      mime_type: detectedMime,
      size: file.size,
      entity_type: entityType ?? null,
      entity_id: entityId ?? null,
    });

    const url = await this.getPresignedDownloadUrl(fileKey);
    return this.toResponseDto(media, url);
  }

  /**
   * Generates a presigned download URL valid for 24 hours.
   */
  async getPresignedDownloadUrl(fileKey: string, expirySeconds = 86400): Promise<string> {
    return this.minioClient.presignedGetObject(this.bucketName, fileKey, expirySeconds);
  }

  /**
   * Generates a presigned upload URL for direct client upload.
   */
  async getPresignedUploadUrl(
    filename: string,
    folder = 'products',
    expirySeconds = 3600,
  ): Promise<{ fileKey: string; uploadUrl: string; expiresIn: number }> {
    const subdomain = this.tenantContext.getSubdomain();
    if (!subdomain) {
      throw new BadRequestException(ResponseMessages.TENANT_CONTEXT_MISSING);
    }

    const ext = path.extname(filename) || '';
    const fileKey = `tenant_${subdomain}/${folder}/${randomUUID()}${ext}`;
    const uploadUrl = await this.minioClient.presignedPutObject(
      this.bucketName,
      fileKey,
      expirySeconds,
    );

    return { fileKey, uploadUrl, expiresIn: expirySeconds };
  }

  async getById(id: string): Promise<MediaResponseDto> {
    const media = await this.findById(id);
    if (!media) throw new NotFoundException(ResponseMessages.NOT_FOUND);
    const fileKey = (media as any).file_key ?? media.fileKey;
    const url = await this.getPresignedDownloadUrl(fileKey);
    return this.toResponseDto(media, url);
  }

  async findByEntity(entityType: string, entityId: string): Promise<MediaResponseDto[]> {
    const rows = await this.findAll(
      'entity_type = $1 AND entity_id = $2 AND deleted_at IS NULL',
      [entityType, entityId],
    );

    return Promise.all(
      rows.map(async (item) => {
        const fileKey = (item as any).file_key ?? item.fileKey;
        const url = await this.getPresignedDownloadUrl(fileKey);
        return this.toResponseDto(item, url);
      }),
    );
  }

  private toResponseDto(row: any, url: string): MediaResponseDto {
    return {
      id: row.id,
      fileKey: row.file_key ?? row.fileKey,
      originalName: row.original_name ?? row.originalName,
      mimeType: row.mime_type ?? row.mimeType,
      size: Number(row.size),
      entityType: row.entity_type ?? row.entityType,
      entityId: row.entity_id ?? row.entityId,
      url,
      createdAt: row.created_at ?? row.createdAt,
    };
  }

  async removeMedia(id: string): Promise<{ id: string }> {
    const media = await this.findById(id);
    if (!media) throw new NotFoundException(ResponseMessages.NOT_FOUND);

    const fileKey = (media as any).file_key ?? media.fileKey;
    if (fileKey) {
      try {
        await this.minioClient.removeObject(this.bucketName, fileKey);
      } catch (error: any) {
        this.logger.warn(`MinIO file removal warning: ${error?.message || error}`);
      }
    } else {
      this.logger.warn(`Skipping MinIO removal for media ${id}: file key is missing`);
    }

    const deleted = await this.softDeleteRow(id);
    if (!deleted) throw new NotFoundException(ResponseMessages.NOT_FOUND);

    return { id };
  }
}
