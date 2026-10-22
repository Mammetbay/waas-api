import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Status } from '../../../_common/enums/Status.enum';

export class QuoteResponseDto {
  @ApiProperty({ example: '550e8400-e29b-41d4-a716-446655440000' })
  id: string;

  @ApiPropertyOptional({ example: '550e8400-e29b-41d4-a716-446655440001' })
  productId?: string;

  @ApiProperty({ example: 'Ali Ressam' })
  customerName: string;

  @ApiProperty({ example: 'ali@example.com' })
  customerEmail: string;

  @ApiPropertyOptional({ example: '+905551234567' })
  customerPhone?: string;

  @ApiPropertyOptional({ example: '100x150cm Yağlı Boya Tablo' })
  requestedDimensions?: string;

  @ApiProperty({ example: 'Tuval üzerine akrilik ve yağlı boya karışık teknik isteniyor.' })
  customNotes: string;

  @ApiPropertyOptional({ example: 450.0 })
  offeredPrice?: number;

  @ApiPropertyOptional({ example: 'Boyutlar ve malzeme teyit edildi. Tahmini teslim 3 hafta.' })
  adminReply?: string;

  @ApiProperty({ enum: Status })
  status: Status;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}
