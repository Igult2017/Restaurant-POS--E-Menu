import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { db } from '../../db';
import { PesapalService } from './pesapal.service';
import { orders, payments } from '../../db/schema';
import { eq } from 'drizzle-orm';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class PaymentsService {
  private readonly logger = new Logger(PaymentsService.name);

  constructor(
    private pesapal: PesapalService,
    private config: ConfigService,
  ) {}

  async initiatePayment(orderId: string, customerInfo: {
    email: string;
    phone: string;
  }, userId?: string) {
    const [order] = await db.select().from(orders).where(eq(orders.id, orderId)).limit(1);
    if (!order) {
      throw new NotFoundException('Order not found');
    }

    if (order.status !== 'PENDING_PAYMENT') {
      throw new BadRequestException('Order is not in pending payment state');
    }

    const merchantReference = `MPL-${order.order_number}`;
    const orderTrackingId = `OT-${Date.now()}`;

    const [payment] = await db.insert(payments).values({
      order_id: orderId,
      provider: 'PESAPAL',
      merchant_reference: merchantReference,
      order_tracking_id: orderTrackingId,
      amount_kes: order.net_kes,
      currency: 'KES',
      status: 'PENDING',
    }).returning();

    const callbackUrl = this.config.get<string>('pesapal.callbackUrl') || '';
    const ipnId = this.config.get<string>('pesapal.ipnId') || '';

    const result = await this.pesapal.submitOrder({
      merchantReference,
      amount: Number(order.net_kes),
      description: `Order ${order.order_number}`,
      callbackUrl: `${callbackUrl}/orders/${orderId}/payment-return`,
      notificationId: ipnId,
      billingAddress: {
        email_address: customerInfo.email,
        phone_number: customerInfo.phone,
        country_code: 'KE',
      },
    });

    return {
      paymentId: payment.id,
      redirectUrl: result.redirectUrl,
      orderTrackingId: result.orderTrackingId,
    };
  }

  async handleIPN(payload: any) {
    const orderTrackingId = payload.OrderTrackingId || payload.orderTrackingId;
    if (!orderTrackingId) {
      throw new BadRequestException('Missing order tracking ID');
    }

    // Verify with Pesapal before trusting the notification
    const statusResult = await this.pesapal.getTransactionStatus(orderTrackingId);

    const [payment] = await db.select().from(payments).where(eq(payments.order_tracking_id, orderTrackingId)).limit(1);

    if (!payment) {
      throw new NotFoundException('Payment record not found');
    }

    const pesapalStatus = statusResult.payment_status_description?.toLowerCase() || '';
    let newStatus: string;

    if (pesapalStatus.includes('completed')) {
      newStatus = 'COMPLETED';
    } else if (pesapalStatus.includes('failed')) {
      newStatus = 'FAILED';
    } else {
      newStatus = 'PENDING';
    }

    // Idempotent: skip if already processed
    if (payment.status === newStatus) {
      this.logger.log(`IPN already processed for ${orderTrackingId}: ${newStatus}`);
      return payment;
    }

    const [updatedPayment] = await db.update(payments)
      .set({
        status: newStatus,
        raw_status_json: statusResult,
        ...(newStatus === 'COMPLETED' ? { paid_at: new Date() } : {}),
      })
      .where(eq(payments.id, payment.id))
      .returning();

    if (newStatus === 'COMPLETED' && payment.order_id) {
      const [order] = await db.select().from(orders).where(eq(orders.id, payment.order_id)).limit(1);
      if (order && order.status !== 'PAID') {
        await db.update(orders)
          .set({ status: 'PAID', paid_at: new Date() })
          .where(eq(orders.id, payment.order_id));
      }
    }

    return updatedPayment;
  }

  async recordCashPayment(orderId: string, amount: number) {
    const [order] = await db.select().from(orders).where(eq(orders.id, orderId)).limit(1);
    if (!order) {
      throw new NotFoundException('Order not found');
    }

    return db.insert(payments).values({
      order_id: orderId,
      provider: 'CASH',
      merchant_reference: `CASH-${uuidv4()}`,
      order_tracking_id: `CASH-${uuidv4()}`,
      amount_kes: amount.toString(),
      currency: 'KES',
      status: 'COMPLETED',
      paid_at: new Date(),
    }).returning();
  }
}
