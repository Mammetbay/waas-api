import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsEnum, IsNotEmpty, IsNumber, IsString } from 'class-validator';
import { DiscountType } from '../../../_common/enums/DiscountType.enum';
import { IsAfterDate } from '../../../_common/decorators/is-after-date.decorator';
import { ValidationMessages } from '../../../_common/enums/ValidationMessages.enum';

export class CreateDiscountsRequestDto {
  @ApiProperty({ example: 'BAHAR20' })
  @IsString()
  @IsNotEmpty()
  code: string;

  @ApiProperty({ enum: DiscountType, example: DiscountType.PERCENTAGE })
  @IsEnum(DiscountType)
  discountType: DiscountType;

  @ApiProperty({ example: 20 })
  @IsNumber()
  value: number;

  @ApiProperty({ example: '2026-10-19T00:00:00.000Z' })
  @IsDateString()
  startDate: string;

  @ApiProperty({ example: '2026-11-19T00:00:00.000Z' })
  @IsDateString()
  @IsAfterDate('startDate', { message: ValidationMessages.END_DATE_MUST_BE_AFTER_START })
  endDate: string;
}
