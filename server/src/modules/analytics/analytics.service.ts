import { Injectable } from '@nestjs/common';
import { db } from '../../db';
import { orders, sales_shifts, order_items, daily_sales_rollups, audit_logs } from '../../db/schema';
import { eq, gte, lt, sql, sum, count, avg, desc, and } from 'drizzle-orm';

@Injectable()
export class AnalyticsService {
  async getOverview(from?: Date, to?: Date) {
    const conditions: any[] = [eq(orders.status, 'PAID')];
    if (from) conditions.push(gte(orders.created_at, from));
    if (to) conditions.push(lt(orders.created_at, to));

    const ordersResult = await db.select({
      gross_kes: orders.gross_kes,
      discount_kes: orders.discount_kes,
      tax_kes: orders.tax_kes,
      delivery_fee_kes: orders.delivery_fee_kes,
      net_kes: orders.net_kes,
      channel: orders.channel,
      created_at: orders.created_at,
    }).from(orders).where(and(...conditions));

    const grossSales = ordersResult.reduce((sum, o) => sum + Number(o.gross_kes), 0);
    const netSales = ordersResult.reduce((sum, o) => sum + Number(o.net_kes), 0);
    const discounts = ordersResult.reduce((sum, o) => sum + Number(o.discount_kes), 0);
    const taxes = ordersResult.reduce((sum, o) => sum + Number(o.tax_kes), 0);
    const orderCount = ordersResult.length;
    const aov = orderCount > 0 ? netSales / orderCount : 0;

    const channelMix: Record<string, number> = {};
    ordersResult.forEach((o) => {
      channelMix[o.channel] = (channelMix[o.channel] || 0) + Number(o.net_kes);
    });

    return {
      gross_sales: grossSales,
      net_sales: netSales,
      discounts,
      taxes,
      order_count: orderCount,
      average_order_value: aov,
      channel_mix: channelMix,
    };
  }

  async getItemSales(from?: Date, to?: Date) {
    const conditions: any[] = [eq(orders.status, 'PAID')];
    if (from) conditions.push(gte(orders.created_at, from));
    if (to) conditions.push(lt(orders.created_at, to));

    return db.select({
      menu_item_id: order_items.menu_item_id,
      total_quantity: sum(order_items.quantity).mapWith(Number),
      avg_unit_price: avg(order_items.unit_price_kes).mapWith(Number),
    }).from(order_items)
      .innerJoin(orders, eq(order_items.order_id, orders.id))
      .where(and(...conditions))
      .groupBy(order_items.menu_item_id)
      .orderBy(desc(sum(order_items.quantity)))
      .limit(20);
  }

  async getHourlyHeatmap(date?: Date) {
    const conditions: any[] = [eq(orders.status, 'PAID')];
    if (date) {
      conditions.push(gte(orders.created_at, date));
      conditions.push(lt(orders.created_at, new Date(date.getTime() + 24 * 60 * 60000)));
    }

    const hour = sql<number>`EXTRACT(HOUR FROM ${orders.created_at})`;

    return db.select({
      hour,
      total_net_kes: sum(orders.net_kes).mapWith(Number),
      order_count: count().mapWith(Number),
    }).from(orders).where(and(...conditions)).groupBy(hour).orderBy(hour);
  }

  async getShiftReport(shiftId: string) {
    const [shift] = await db.select().from(sales_shifts).where(eq(sales_shifts.id, shiftId)).limit(1);
    if (!shift) {
      throw new Error('Shift not found');
    }

    const shiftOrders = await db.select().from(orders).where(
      and(eq(orders.shift_id, shiftId), eq(orders.status, 'PAID'))
    );

    const cashSales = shiftOrders.reduce((sum, o) => sum + Number(o.net_kes), 0);

    return {
      shift_id: shift.id,
      opened_at: shift.opened_at,
      closed_at: shift.closed_at,
      opening_cash: Number(shift.opening_cash_kes),
      counted_cash: shift.closing_cash_counted_kes ? Number(shift.closing_cash_counted_kes) : null,
      expected_cash: shift.expected_cash_kes ? Number(shift.expected_cash_kes) : null,
      variance: shift.variance_kes ? Number(shift.variance_kes) : null,
      cash_sales: cashSales,
      order_count: shiftOrders.length,
      status: shift.status,
    };
  }

  async openShift(userId: string, openingCashKes: number) {
    // Close any open shift for this user first
    await db.update(sales_shifts)
      .set({ status: 'CLOSED', closed_at: new Date() })
      .where(and(eq(sales_shifts.opened_by, userId), eq(sales_shifts.status, 'OPEN')));

    const [shift] = await db.insert(sales_shifts).values({
      opened_by: userId,
      opened_at: new Date(),
      opening_cash_kes: openingCashKes.toString(),
      status: 'OPEN',
    }).returning();

    return shift;
  }

  async closeShift(shiftId: string, userId: string, countedCashKes: number) {
    const [shift] = await db.select().from(sales_shifts).where(eq(sales_shifts.id, shiftId)).limit(1);
    if (!shift) {
      throw new Error('Shift not found');
    }
    if (shift.status !== 'OPEN') {
      throw new Error('Shift is not open');
    }

    const shiftOrders = await db.select().from(orders).where(
      and(eq(orders.shift_id, shiftId), eq(orders.status, 'PAID'))
    );

    const cashSales = shiftOrders.reduce((sum, o) => sum + Number(o.net_kes), 0);
    const expectedCash = Number(shift.opening_cash_kes) + cashSales;
    const variance = countedCashKes - expectedCash;

    const [updated] = await db.update(sales_shifts)
      .set({
        status: 'CLOSED',
        closed_at: new Date(),
        closed_by: userId,
        closing_cash_counted_kes: countedCashKes.toString(),
        expected_cash_kes: expectedCash.toString(),
        variance_kes: variance.toString(),
      })
      .where(eq(sales_shifts.id, shiftId))
      .returning();

    await db.insert(audit_logs).values({
      user_id: userId,
      action: 'SHIFT_CLOSE',
      entity_type: 'shift',
      entity_id: shiftId,
      before_json: { status: 'OPEN', opening_cash_kes: shift.opening_cash_kes },
      after_json: { status: 'CLOSED', counted_cash_kes: countedCashKes, variance_kes: variance },
    });

    return updated;
  }

  async populateDailyRollup(date?: Date) {
    const targetDate = date || new Date();
    const startOfDay = new Date(targetDate.getFullYear(), targetDate.getMonth(), targetDate.getDate());
    const endOfDay = new Date(targetDate.getFullYear(), targetDate.getMonth(), targetDate.getDate() + 1);

    const channels = ['WEB', 'QR_DINE_IN', 'COUNTER_POS', 'PICKUP', 'DELIVERY'];

    for (const channel of channels) {
      const [result] = await db.select({
        gross_kes: sum(orders.gross_kes),
        discounts_kes: sum(orders.discount_kes),
        refunds_kes: sql`0`,
        net_kes: sum(orders.net_kes),
        orders_count: count(),
        avg_ticket_kes: avg(orders.net_kes),
      }).from(orders).where(
        and(
          eq(orders.status, 'PAID'),
          gte(orders.created_at, startOfDay),
          lt(orders.created_at, endOfDay),
          eq(orders.channel, channel)
        )
      );

      await db.insert(daily_sales_rollups).values({
        date_eat: startOfDay,
        channel,
        gross_kes: result.gross_kes?.toString() || '0',
        discounts_kes: result.discounts_kes?.toString() || '0',
        refunds_kes: result.refunds_kes?.toString() || '0',
        net_kes: result.net_kes?.toString() || '0',
        orders_count: Number(result.orders_count) || 0,
        avg_ticket_kes: result.avg_ticket_kes?.toString() || '0',
      }).onConflictDoUpdate({
        target: [daily_sales_rollups.date_eat, daily_sales_rollups.channel],
        set: {
          gross_kes: result.gross_kes?.toString() || '0',
          discounts_kes: result.discounts_kes?.toString() || '0',
          refunds_kes: result.refunds_kes?.toString() || '0',
          net_kes: result.net_kes?.toString() || '0',
          orders_count: Number(result.orders_count) || 0,
          avg_ticket_kes: result.avg_ticket_kes?.toString() || '0',
        },
      });
    }

    return { date: startOfDay, channels: channels.length };
  }
}
