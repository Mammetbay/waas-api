import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsNumber, IsOptional, IsString } from 'class-validator';
import { Status } from '../../../_common/enums/Status.enum';

export class ReplyQuoteRequestDto {
  @ApiProperty({ example: 18500.0 })
  @IsNumber()
  offeredPrice: number;

  @ApiPropertyOptional({ example: '100x140 cm özel çalışma 3 hafta içinde teslim edilebilir.' })
  @IsOptional()
  @IsString()
  adminReply?: string;

  @ApiPropertyOptional({ enum: Status, default: Status.ACTIVE })
  @IsOptional()
  @IsEnum(Status)
  status?: Status;
}
