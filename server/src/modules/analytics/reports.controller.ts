import {
  Controller,
  Get,
  Query,
} from '@nestjs/common';
import { AnalyticsService } from './analytics.service';
import { db } from '../../db';
import { audit_logs, orders } from '../../db/schema';
import { eq, gte, lt, and, sql, sum, count, desc } from 'drizzle-orm';

@Controller('reports')
export class ReportsController {
  constructor(private analytics: AnalyticsService) {}

  @Get('z-report')
  async zReport(@Query('date') date: string, @Query('format') format?: 'json' | 'csv') {
    const targetDate = new Date(date);
    const endDate = new Date(targetDate.getTime() + 24 * 60 * 60000);

    const conditions = [
      gte(orders.created_at, targetDate),
      lt(orders.created_at, endDate),
      eq(orders.status, 'PAID'),
    ];

    const ordersResult = await db.select({
      id: orders.id,
      order_number: orders.order_number,
      channel: orders.channel,
      gross_kes: orders.gross_kes,
      discount_kes: orders.discount_kes,
      tax_kes: orders.tax_kes,
      delivery_fee_kes: orders.delivery_fee_kes,
      net_kes: orders.net_kes,
      created_at: orders.created_at,
    }).from(orders).where(and(...conditions));

    const grossSales = ordersResult.reduce((sum, o) => sum + Number(o.gross_kes), 0);
    const netSales = ordersResult.reduce((sum, o) => sum + Number(o.net_kes), 0);
    const discounts = ordersResult.reduce((sum, o) => sum + Number(o.discount_kes), 0);
    const taxes = ordersResult.reduce((sum, o) => sum + Number(o.tax_kes), 0);
    const deliveryFees = ordersResult.reduce((sum, o) => sum + Number(o.delivery_fee_kes), 0);
    const orderCount = ordersResult.length;

    const report = {
      date,
      gross_sales: grossSales,
      net_sales: netSales,
      discounts,
      taxes,
      delivery_fees: deliveryFees,
      order_count: orderCount,
      average_order_value: orderCount > 0 ? netSales / orderCount : 0,
      orders: ordersResult,
    };

    if (format === 'csv') {
      const csv = this.ordersToCSV(ordersResult, report);
      return { format: 'csv', data: csv, filename: `z-report-${date}.csv` };
    }

    return report;
  }

  private ordersToCSV(orders: any[], summary: any): string {
    const headers = ['Order Number', 'Channel', 'Gross (KES)', 'Discount (KES)', 'Tax (KES)', 'Delivery Fee (KES)', 'Net (KES)', 'Created At'];
    const rows = orders.map(o => [
      o.order_number,
      o.channel,
      o.gross_kes,
      o.discount_kes,
      o.tax_kes,
      o.delivery_fee_kes,
      o.net_kes,
      o.created_at,
    ]);
    const summaryRows = [
      ['', '', '', '', '', '', '', ''],
      ['SUMMARY', '', '', '', '', '', '', ''],
      ['Gross Sales', '', summary.gross_sales, '', '', '', '', ''],
      ['Net Sales', '', summary.net_sales, '', '', '', '', ''],
      ['Discounts', '', summary.discounts, '', '', '', '', ''],
      ['Taxes', '', summary.taxes, '', '', '', '', ''],
      ['Order Count', '', summary.order_count, '', '', '', '', ''],
    ];
    const allRows = [headers, ...rows, ...summaryRows];
    return allRows.map(row => row.map(cell => `"${cell}"`).join(',')).join('\n');
  }

  @Get('audit-log')
  async getAuditLog(
    @Query('from') from?: string,
    @Query('to') to?: string,
    @Query('entity_type') entity_type?: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    const conditions: any[] = [];
    if (from) conditions.push(gte(audit_logs.created_at, new Date(from)));
    if (to) conditions.push(lt(audit_logs.created_at, new Date(to)));
    if (entity_type) conditions.push(eq(audit_logs.entity_type, entity_type));

    const pageNum = page ?? 1;
    const limitNum = limit ?? 50;
    const offset = (pageNum - 1) * limitNum;

    const [logs, totalResult] = await Promise.all([
      db.select().from(audit_logs).where(conditions.length > 0 ? and(...conditions) : undefined)
        .orderBy(desc(audit_logs.created_at)).offset(offset).limit(limitNum),
      db.select({ count: sql`count(*)` }).from(audit_logs).where(conditions.length > 0 ? and(...conditions) : undefined),
    ]);

    const total = Number(totalResult[0]?.count);
    return {
      audit_logs: logs,
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum),
    };
  }
}
