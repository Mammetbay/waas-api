import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { DataSource } from 'typeorm';
import { Status } from '../_common/enums/Status.enum';

@Injectable()
export class DiscountsTask {
  private readonly logger = new Logger(DiscountsTask.name);

  constructor(private readonly dataSource: DataSource) {}

  @Cron(CronExpression.EVERY_HOUR)
  async deactivateExpiredDiscountsAcrossTenants() {
    const tenants = await this.dataSource.query(
      `SELECT schema_name FROM public.tenants WHERE status = $1 AND deleted_at IS NULL`,
      [Status.ACTIVE],
    );

    for (const tenant of tenants) {
      const schema = tenant.schema_name;
      if (!/^[a-z0-9_]+$/.test(schema)) continue;
      await this.dataSource.query(
        `UPDATE "${schema}"."discounts"
         SET status = $1, updated_at = NOW()
         WHERE end_date < NOW() AND status = $2 AND deleted_at IS NULL`,
        [Status.PASSIVE, Status.ACTIVE],
      );
    }

    this.logger.debug(`Checked expired discounts across ${tenants.length} active tenant schemas.`);
  }
}
