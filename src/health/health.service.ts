import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DataSource } from 'typeorm';
import { Client as MinioClient } from 'minio';

@Injectable()
export class HealthService {
  private readonly logger = new Logger(HealthService.name);
  private readonly minioClient: MinioClient;
  private readonly bucketName: string;

  constructor(
    private readonly dataSource: DataSource,
    private readonly configService: ConfigService,
  ) {
    this.bucketName = this.configService.get<string>('MINIO_BUCKET', 'platform-media');
    this.minioClient = new MinioClient({
      endPoint: this.configService.get<string>('MINIO_ENDPOINT', 'localhost'),
      port: Number(this.configService.get<number>('MINIO_PORT', 9000)),
      useSSL: this.configService.get<string>('MINIO_USE_SSL', 'false') === 'true',
      accessKey: this.configService.get<string>('MINIO_ACCESS_KEY', 'minioadmin'),
      secretKey: this.configService.get<string>('MINIO_SECRET_KEY', 'minioadmin'),
    });
  }

  async check() {
    let dbStatus = 'down';
    let storageStatus = 'down';

    // 1. Check PostgreSQL database connectivity
    try {
      await this.dataSource.query('SELECT 1');
      dbStatus = 'up';
    } catch (error: any) {
      this.logger.error(`Database health check failed: ${error?.message || error}`);
    }

    // 2. Check MinIO storage connectivity
    try {
      await this.minioClient.bucketExists(this.bucketName);
      storageStatus = 'up';
    } catch (error: any) {
      this.logger.warn(`MinIO health check failed: ${error?.message || error}`);
    }

    const memoryUsage = process.memoryUsage();
    const isHealthy = dbStatus === 'up';

    return {
      status: isHealthy ? 'ok' : 'degraded',
      timestamp: new Date().toISOString(),
      uptimeSeconds: Math.floor(process.uptime()),
      services: {
        database: dbStatus,
        storage: storageStatus,
      },
      memory: {
        heapUsedMb: Math.round(memoryUsage.heapUsed / 1024 / 1024),
        rssMb: Math.round(memoryUsage.rss / 1024 / 1024),
      },
    };
  }
}
