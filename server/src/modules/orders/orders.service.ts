import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { db } from '../../db';
import { orders, order_items, order_adjustments, menu_items, offers, customers, audit_logs, menu_item_modifiers } from '../../db/schema';
import { eq, and, desc, asc, SQL, count, gte, lt, sql } from 'drizzle-orm';
import { KdsGateway } from '../kds/gateway/kds.gateway';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class OrdersService {
  constructor(private kdsGateway: KdsGateway) {}
  async createOrder(data: {
    customer_id?: string;
    channel: string;
    order_type: string;
    table_number?: string;
    items: Array<{ menu_item_id: string; quantity: number; modifiers_json?: any }>;
    offer_id?: string;
    discount_code?: string;
  }, cashierId?: string) {
    return db.transaction(async (tx) => {
      let gross = 0;
      let tax = 0;

      const orderItems: any[] = [];
      for (const item of data.items) {
        // Lock the menu item row to prevent concurrent overselling
        const [menuItem] = await tx.select().from(menu_items)
          .where(eq(menu_items.id, item.menu_item_id))
          .for('update')
          .limit(1);
        if (!menuItem) {
          throw new NotFoundException(`Menu item ${item.menu_item_id} not found`);
        }
        if (!menuItem.is_available) {
          throw new BadRequestException(`Menu item ${menuItem.name} is unavailable`);
        }

        const unitPrice = Number(menuItem.price_kes);
        const itemTotal = unitPrice * item.quantity;
        gross += itemTotal;
        tax += itemTotal * (Number(menuItem.tax_rate_pct) / 100);

        // Validate modifiers against DB
        const validatedModifiers: Record<string, any> = {};
        if (item.modifiers_json && typeof item.modifiers_json === 'object') {
          const modifierIds = Object.keys(item.modifiers_json);
          for (const modId of modifierIds) {
            const [mod] = await tx.select()
              .from(menu_item_modifiers)
              .where(
                and(
                  eq(menu_item_modifiers.menu_item_id, item.menu_item_id),
                  eq(menu_item_modifiers.id, modId),
                )
              )
              .limit(1);
            if (mod) {
              validatedModifiers[modId] = item.modifiers_json[modId];
            }
          }
        }

        orderItems.push({
          menu_item_id: item.menu_item_id,
          quantity: item.quantity,
          unit_price_kes: unitPrice,
          modifiers_json: validatedModifiers,
        });
      }

      let discount = 0;
      if (data.offer_id) {
        const [offer] = await tx.select().from(offers).where(eq(offers.id, data.offer_id)).limit(1);
        if (offer && offer.is_active) {
          // Check usage limit before applying discount
          if (offer.usage_limit && Number(offer.usage_count) >= Number(offer.usage_limit)) {
            throw new BadRequestException('Offer usage limit reached');
          }
          if (offer.discount_type === 'PERCENT') {
            discount = gross * (Number(offer.value) / 100);
          } else {
            discount = Number(offer.value);
          }
          // Increment usage count atomically with limit check
          await tx.update(offers)
            .set({ usage_count: sql`${offers.usage_count} + 1` })
            .where(
              and(
                eq(offers.id, data.offer_id),
                sql`${offers.usage_count} < ${offers.usage_limit}`
              )
            );
        }
      }

      const net = gross - discount + tax;
      const orderNumber = `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`;

      const [order] = await tx.insert(orders).values({
        order_number: orderNumber,
        customer_id: data.customer_id,
        channel: data.channel,
        order_type: data.order_type,
        table_number: data.table_number,
        cashier_id: cashierId,
        offer_id: data.offer_id,
        gross_kes: gross.toString(),
        discount_kes: discount.toString(),
        tax_kes: tax.toString(),
        net_kes: net.toString(),
        status: 'PENDING_PAYMENT',
      }).returning();

      await tx.insert(order_items).values(
        orderItems.map((item) => ({ ...item, order_id: order.id }))
      );

      await db.insert(audit_logs).values({
        user_id: cashierId,
        action: 'ORDER_CREATE',
        entity_type: 'order',
        entity_id: order.id,
        before_json: {},
        after_json: {
          order_number: order.order_number,
          gross_kes: order.gross_kes,
          net_kes: order.net_kes,
          channel: order.channel,
        },
      });

      this.kdsGateway.emitOrderCreated(order);

      return tx.select()
        .from(orders)
        .where(eq(orders.id, order.id))
        .limit(1);
    });
  }

  async getOrder(id: string) {
    const [order] = await db.select().from(orders).where(eq(orders.id, id)).limit(1);
    if (!order) {
      throw new NotFoundException('Order not found');
    }
    return order;
  }

  async getOrders(filters: {
    status?: string;
    channel?: string;
    cashier_id?: string;
    from?: Date;
    to?: Date;
    page?: number;
    limit?: number;
  }) {
    const conditions: SQL[] = [];
    if (filters.status) conditions.push(eq(orders.status, filters.status));
    if (filters.channel) conditions.push(eq(orders.channel, filters.channel));
    if (filters.cashier_id) conditions.push(eq(orders.cashier_id, filters.cashier_id));
    if (filters.from) conditions.push(gte(orders.created_at, filters.from));
    if (filters.to) conditions.push(lt(orders.created_at, filters.to));

    const page = filters.page ?? 1;
    const limit = Math.min(filters.limit ?? 20, 100); // Cap at 100 to prevent DoS
    const offset = (page - 1) * limit;

    const [ordersResult, totalResult] = await Promise.all([
      db.select().from(orders).where(conditions.length > 0 ? and(...conditions) : undefined)
        .orderBy(desc(orders.created_at)).offset(offset).limit(limit),
      db.select({ count: count() }).from(orders).where(conditions.length > 0 ? and(...conditions) : undefined),
    ]);

    const total = Number(totalResult[0]?.count);
    return {
      orders: ordersResult,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async updateOrderStatus(id: string, status: string, userId: string) {
    const [order] = await db.select().from(orders).where(eq(orders.id, id)).limit(1);
    if (!order) {
      throw new NotFoundException('Order not found');
    }

    const validTransitions: Record<string, string[]> = {
      PENDING_PAYMENT: ['PAID', 'CANCELLED', 'VOIDED'],
      PAID: ['COMPLETED', 'REFUNDED'],
      COMPLETED: [],
      CANCELLED: [],
      VOIDED: [],
      REFUNDED: [],
    };

    const currentStatus = order.status as string;
    const allowed = validTransitions[currentStatus] || [];
    if (!allowed.includes(status)) {
      throw new BadRequestException(`Invalid status transition from ${currentStatus} to ${status}`);
    }

    const updateData: any = { status };
    if (status === 'PAID') {
      updateData.paid_at = new Date();
    }

    const [result] = await db.update(orders).set(updateData).where(eq(orders.id, id)).returning();

    await db.insert(audit_logs).values({
      user_id: userId,
      action: 'ORDER_STATUS_CHANGE',
      entity_type: 'order',
      entity_id: id,
      before_json: { status: order.status },
      after_json: { status },
    });

    this.kdsGateway.emitOrderStatusChanged(id, status);

    return result;
  }

  async voidOrderItem(orderId: string, itemId: string, reason: string, approvedBy: string) {
    return db.transaction(async (tx) => {
      const [orderItem] = await tx.select().from(order_items).where(eq(order_items.id, itemId)).limit(1);
      if (!orderItem || orderItem.order_id !== orderId) {
        throw new NotFoundException('Order item not found');
      }

      const voidAmount = Number(orderItem.unit_price_kes) * orderItem.quantity;

      await tx.insert(order_adjustments).values({
        order_id: orderId,
        type: 'VOID',
        amount_kes: voidAmount.toString(),
        reason_code: reason,
        approved_by: approvedBy,
      });

      const [updated] = await tx.update(orders)
        .set({
          discount_kes: (Number(orderItem.unit_price_kes) * orderItem.quantity).toString(),
        })
        .where(eq(orders.id, orderId))
        .returning();

      await db.insert(audit_logs).values({
        user_id: approvedBy,
        action: 'ITEM_VOID',
        entity_type: 'order_item',
        entity_id: itemId,
        before_json: { unit_price_kes: orderItem.unit_price_kes, quantity: orderItem.quantity },
        after_json: { void_amount_kes: voidAmount.toString(), reason_code: reason },
      });

      return updated;
    });
  }

  async getOrderStatus(id: string) {
    const [order] = await db.select({
      id: orders.id,
      order_number: orders.order_number,
      status: orders.status,
      paid_at: orders.paid_at,
    }).from(orders).where(eq(orders.id, id)).limit(1);
    if (!order) {
      throw new NotFoundException('Order not found');
    }
    return order;
  }
}
