import { Processor } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { WhatsAppService } from '../whatsapp.service';

@Processor('whatsapp')
export class WhatsAppQueueProcessor extends WorkerHost {
  private readonly logger = new Logger(WhatsAppQueueProcessor.name);

  constructor(private whatsappService: WhatsAppService) {
    super();
  }

  async process(job: Job<{ to: string; message: string }>) {
    return this.sendMessage(job);
  }

  async sendMessage(job: Job<{ to: string; message: string }>) {
    const { to, message } = job.data;
    this.logger.log(`Processing WhatsApp message to ${to}`);

    try {
      const result = await this.whatsappService.sendMessage(to, message);
      if (!result.success) {
        this.logger.error(`WhatsApp message failed: ${result.error?.message}`);
        throw new Error(result.error?.message || 'WhatsApp send failed');
      }
      this.logger.log(`WhatsApp message sent: ${result.metaMessageId}`);
    } catch (error) {
      this.logger.error(`WhatsApp message error: ${error.message}`);
      throw error;
    }
  }
}
