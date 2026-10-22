import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { HealthService } from './health.service';
import { BaseResponse } from '../_base/response/base.response';
import { ResponseMessages } from '../_common/enums/ResponseMessages.enum';

@ApiTags('System: Health & Monitoring')
@Controller('health')
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  @Get()
  @ApiOperation({ summary: 'Platform & service health check (Database, Storage, Memory)' })
  async check() {
    const result = await this.healthService.check();
    return BaseResponse.ok(result, ResponseMessages.SUCCESS);
  }
}
