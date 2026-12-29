import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { db } from '../../db';
import { orders, order_items, menu_items, customers } from '../../db/schema';
import { eq, sql, asc } from 'drizzle-orm';

@Injectable()
export class KdsService {
  async getKitchenTickets() {
    const ordersResult = await db.select({
      id: orders.id,
      order_number: orders.order_number,
      table_number: orders.table_number,
      channel: orders.channel,
      status: orders.status,
      created_at: orders.created_at,
      customer_name: customers.name,
    }).from(orders)
      .leftJoin(customers, eq(orders.customer_id, customers.id))
      .where(sql`${orders.status} IN ('PAID', 'PREPARING', 'READY')`)
      .orderBy(asc(orders.created_at));

    const items = await db.select({
      id: order_items.id,
      order_id: order_items.order_id,
      name: menu_items.name,
      quantity: order_items.quantity,
      modifiers: order_items.modifiers_json,
    }).from(order_items)
      .innerJoin(menu_items, eq(order_items.menu_item_id, menu_items.id))
      .where(sql`${order_items.order_id} IN (${ordersResult.map(o => `'${o.id}'`).join(', ')})`);

    const itemsByOrder: Record<string, any[]> = {};
    for (const item of items) {
      if (!itemsByOrder[item.order_id]) itemsByOrder[item.order_id] = [];
      itemsByOrder[item.order_id].push({
        id: item.id,
        name: item.name,
        quantity: item.quantity,
        modifiers: item.modifiers,
      });
    }

    return ordersResult.map((order) => ({
      id: order.id,
      order_number: order.order_number,
      table_number: order.table_number,
      channel: order.channel,
      status: order.status,
      created_at: order.created_at,
      customer_name: order.customer_name,
      items: itemsByOrder[order.id] || [],
    }));
  }

  async updateTicketStatus(orderId: string, status: string, userId?: string) {
    const [order] = await db.select().from(orders).where(eq(orders.id, orderId)).limit(1);
    if (!order) {
      throw new NotFoundException('Order not found');
    }

    return db.update(orders).set({ status }).where(eq(orders.id, orderId)).returning();
  }

  async getTicketById(orderId: string) {
    const [order] = await db.select().from(orders).where(eq(orders.id, orderId)).limit(1);
    if (!order) {
      throw new NotFoundException('Order not found');
    }

    const items = await db.select({
      id: order_items.id,
      name: menu_items.name,
      quantity: order_items.quantity,
      modifiers: order_items.modifiers_json,
    }).from(order_items)
      .innerJoin(menu_items, eq(order_items.menu_item_id, menu_items.id))
      .where(eq(order_items.order_id, orderId));

    return {
      ...order,
      items,
    };
  }
}
