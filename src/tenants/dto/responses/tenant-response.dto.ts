import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { BusinessTypeEnum } from '../../../_common/enums/BusinessType.enum';
import { AppModulesEnum } from '../../../_common/enums/AppModules.enum';
import { Status } from '../../../_common/enums/Status.enum';

export class TenantResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  businessName: string;

  @ApiProperty()
  subdomain: string;

  @ApiPropertyOptional()
  customDomain?: string;

  @ApiProperty()
  fullDomain: string;

  @ApiProperty()
  schemaName: string;

  @ApiProperty({ enum: BusinessTypeEnum })
  businessType: BusinessTypeEnum;

  @ApiProperty({ enum: AppModulesEnum, isArray: true })
  activeModules: AppModulesEnum[];

  @ApiProperty({ enum: Status })
  status: Status;

  @ApiProperty({ example: 3 })
  schemaVersion: number;
}
