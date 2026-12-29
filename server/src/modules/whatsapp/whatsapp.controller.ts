import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import { WhatsAppService } from './whatsapp.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { RolesGuard } from '../../common/guards/roles.guard';

@Controller('whatsapp')
export class WhatsAppController {
  constructor(private whatsapp: WhatsAppService) {}

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'MANAGER')
  @Post('campaigns')
  createCampaign(@Body() body: any) {
    return this.whatsapp.createCampaign(body);
  }

  @Get('campaigns')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'MANAGER')
  getCampaigns() {
    return this.whatsapp.getCampaigns();
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'MANAGER')
  @Post('messages')
  sendMessage(@Body() body: { to: string; message: string }) {
    return this.whatsapp.queueMessage(body.to, body.message);
  }

  @Post('webhook')
  handleWebhook(@Body() body: any) {
    return this.whatsapp.handleWebhook(body);
  }
}

