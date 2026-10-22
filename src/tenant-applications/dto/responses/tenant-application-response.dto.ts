import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { BusinessTypeEnum } from '../../../_common/enums/BusinessType.enum';
import { ApplicationStatus } from '../../enums/application-status.enum';

export class TenantApplicationResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  businessName: string;

  @ApiProperty()
  desiredSubdomain: string;

  @ApiProperty({ enum: BusinessTypeEnum })
  businessType: BusinessTypeEnum;

  @ApiProperty()
  ownerFullName: string;

  @ApiProperty()
  ownerEmail: string;

  @ApiProperty()
  ownerPhone: string;

  @ApiPropertyOptional()
  notes?: string;

  @ApiProperty({ enum: ApplicationStatus })
  status: ApplicationStatus;

  @ApiPropertyOptional()
  adminNotes?: string;

  @ApiProperty()
  createdAt: Date;
}
