import { ApiProperty } from '@nestjs/swagger';

export class PresignedUrlResponseDto {
  @ApiProperty({ example: 'tenant_m_mobile/products/uuid.webp' })
  fileKey: string;

  @ApiProperty({ example: 'http://localhost:9000/platform-media/tenant_m_mobile/products/uuid.webp?uploadToken=...' })
  uploadUrl: string;

  @ApiProperty({ example: 3600, description: 'Expiry duration in seconds' })
  expiresIn: number;
}
