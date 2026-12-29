import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { db } from '../../db';
import { whatsapp_campaigns, whatsapp_messages, customers } from '../../db/schema';
import { eq, desc, and } from 'drizzle-orm';

@Injectable()
export class WhatsAppService {
  private readonly logger = new Logger(WhatsAppService.name);

  constructor(
    private config: ConfigService,
    @InjectQueue('whatsapp') private whatsappQueue: Queue,
  ) {}

  async queueMessage(to: string, message: string) {
    return this.whatsappQueue.add('sendMessage', { to, message }, {
      attempts: 3,
      backoff: { type: 'exponential', delay: 1000 },
    });
  }

  async sendMessage(to: string, message: string) {
    const accessToken = this.config.get<string>('whatsapp.accessToken');
    const phoneNumberId = this.config.get<string>('whatsapp.phoneNumberId');
    const apiVersion = this.config.get<string>('whatsapp.apiVersion');

    const url = `https://graph.facebook.com/${apiVersion}/${phoneNumberId}/messages`;

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messaging_product: 'whatsapp',
          to,
          type: 'text',
          text: { body: message },
        }),
      });

      const data = await response.json();

      return {
        success: response.ok,
        metaMessageId: data.messages?.[0]?.id,
        error: data.error,
      };
    } catch (error) {
      this.logger.error('WhatsApp send failed', error);
      return { success: false, error: error.message };
    }
  }

  async createCampaign(data: {
    template_name: string;
    segment_filter: any;
    created_by: string;
  }) {
    return db.insert(whatsapp_campaigns).values({
      template_name: data.template_name,
      segment_filter: data.segment_filter,
      status: 'DRAFT',
      created_by: data.created_by,
    }).returning();
  }

  async getCampaigns() {
    return db.select().from(whatsapp_campaigns).orderBy(desc(whatsapp_campaigns.created_at));
  }

  async handleWebhook(payload: any) {
    const entry = payload.entry?.[0];
    const changes = entry?.changes?.[0];
    const value = changes?.value;

    if (!value) return;

    // Handle STOP/OPT-OUT from inbound messages
    for (const message of value.messages || []) {
      const messageText = (message.text?.body || '').toLowerCase().trim();
      const isOptOut = ['stop', 'opt-out', 'optout', 'unsubscribe', 'quit', 'end', 'cancel'].includes(messageText);

      if (isOptOut && message.from) {
        // Find customer by phone number and opt them out
        await db.update(customers)
          .set({ marketing_opt_in: false, opted_in_at: null })
          .where(eq(customers.phone_e164, message.from));
        this.logger.log(`Customer opted out: ${message.from}`);
      }

      await db.update(whatsapp_messages)
        .set({ status: 'DELIVERED', sent_at: new Date() })
        .where(eq(whatsapp_messages.meta_message_id, message.id));
    }

    for (const status of value.statuses || []) {
      const msgStatus = status.status === 'delivered' ? 'DELIVERED' : status.status === 'read' ? 'READ' : 'FAILED';
      await db.update(whatsapp_messages)
        .set({ status: msgStatus, sent_at: new Date() })
        .where(eq(whatsapp_messages.meta_message_id, status.id));
    }
  }
}
