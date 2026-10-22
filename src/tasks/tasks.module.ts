import { Module } from '@nestjs/common';
import { DiscountsTask } from './discounts.task';

@Module({
  providers: [DiscountsTask],
})
export class TasksModule {}
