import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ResponseMessages } from '../../_common/enums/ResponseMessages.enum';

export class BaseResponse<T = any> {
  @ApiProperty({ example: true })
  success: boolean;

  @ApiProperty({ example: ResponseMessages.SUCCESS })
  message: string;

  @ApiPropertyOptional()
  data?: T;

  @ApiPropertyOptional()
  meta?: Record<string, any>;

  @ApiProperty({ example: '2026-10-19T12:00:00.000Z' })
  timestamp: string;

  constructor(partial: {
    success: boolean;
    message: string;
    data?: T;
    meta?: Record<string, any>;
  }) {
    this.success = partial.success;
    this.message = partial.message;
    this.data = partial.data;
    this.meta = partial.meta;
    this.timestamp = new Date().toISOString();
  }

  static ok<T>(
    data?: T,
    message: string = ResponseMessages.SUCCESS,
    meta?: Record<string, any>,
  ): BaseResponse<T> {
    return new BaseResponse<T>({
      success: true,
      message,
      data,
      meta,
    });
  }

  static fail<T = null>(
    message: string = ResponseMessages.BAD_REQUEST,
    data?: T,
  ): BaseResponse<T> {
    return new BaseResponse<T>({
      success: false,
      message,
      data,
    });
  }
}
