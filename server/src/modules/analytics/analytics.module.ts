import { Module } from '@nestjs/common';
import { AnalyticsController } from './analytics.controller';
import { ReportsController } from './reports.controller';
import { AnalyticsService } from './analytics.service';

@Module({
  controllers: [AnalyticsController, ReportsController],
  providers: [AnalyticsService],
  exports: [AnalyticsService],
})
export class AnalyticsModule {}
