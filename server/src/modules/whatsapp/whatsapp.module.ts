import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { WhatsAppController } from './whatsapp.controller';
import { WhatsAppService } from './whatsapp.service';
import { WhatsAppQueueProcessor } from './queue/whatsapp.queue.processor';

@Module({
  imports: [
    BullModule.registerQueue({
      name: 'whatsapp',
    }),
  ],
  controllers: [WhatsAppController],
  providers: [WhatsAppService, WhatsAppQueueProcessor],
  exports: [WhatsAppService],
})
export class WhatsAppModule {}
