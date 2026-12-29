import {
  Controller,
  Get,
  Query,
  Param,
  Post,
  Patch,
  Body,
  UseGuards,
  Req,
} from '@nestjs/common';
import { AnalyticsService } from './analytics.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Request } from 'express';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe';
import { z } from 'zod';
import { db } from '../../db';
import { sql } from 'drizzle-orm';

const OpenShiftSchema = z.object({
  opening_cash_kes: z.number().nonnegative(),
});

const CloseShiftSchema = z.object({
  counted_cash_kes: z.number().nonnegative(),
});

@Controller('analytics')
export class AnalyticsController {
  constructor(private analytics: AnalyticsService) {}

  @Get('overview')
  getOverview(@Query('from') from?: string, @Query('to') to?: string) {
    return this.analytics.getOverview(
      from ? new Date(from) : undefined,
      to ? new Date(to) : undefined,
    );
  }

  @Get('items')
  getItemSales(@Query('from') from?: string, @Query('to') to?: string) {
    return this.analytics.getItemSales(
      from ? new Date(from) : undefined,
      to ? new Date(to) : undefined,
    );
  }

  @Get('heatmap')
  getHourlyHeatmap(@Query('date') date?: string) {
    return this.analytics.getHourlyHeatmap(date ? new Date(date) : undefined);
  }

  @Get('shifts/:shiftId')
  getShiftReport(@Param('shiftId') shiftId: string) {
    return this.analytics.getShiftReport(shiftId);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'MANAGER', 'CASHIER')
  @Post('shifts/open')
  openShift(
    @Body(new ZodValidationPipe(OpenShiftSchema)) body: { opening_cash_kes: number },
    @Req() req: Request & { user?: { id?: string } },
  ) {
    const userId = req.user?.id;
    if (!userId) {
      throw new Error('User not authenticated');
    }
    return this.analytics.openShift(userId, body.opening_cash_kes);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'MANAGER', 'CASHIER')
  @Patch('shifts/:shiftId/close')
  closeShift(
    @Param('shiftId') shiftId: string,
    @Body(new ZodValidationPipe(CloseShiftSchema)) body: { counted_cash_kes: number },
    @Req() req: Request & { user?: { id?: string } },
  ) {
    const userId = req.user?.id;
    if (!userId) {
      throw new Error('User not authenticated');
    }
    return this.analytics.closeShift(shiftId, userId, body.counted_cash_kes);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'MANAGER')
  @Post('rollup/daily')
  populateDailyRollup(@Query('date') date?: string) {
    return this.analytics.populateDailyRollup(date ? new Date(date) : undefined);
  }

  @Get('health')
  async health() {
    try {
      await db.execute(sql`SELECT 1`);
      return { status: 'healthy', database: 'connected', timestamp: new Date().toISOString() };
    } catch (error) {
      return { status: 'unhealthy', database: 'disconnected', error: error.message, timestamp: new Date().toISOString() };
    }
  }
}

