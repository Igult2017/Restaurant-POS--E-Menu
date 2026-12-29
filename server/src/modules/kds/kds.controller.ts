import {
  Controller,
  Get,
  Patch,
  Body,
  Param,
  UseGuards,
  Req,
} from '@nestjs/common';
import { Request } from 'express';
import { KdsService } from './kds.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { RolesGuard } from '../../common/guards/roles.guard';

@Controller('kds')
export class KdsController {
  constructor(private kds: KdsService) {}

  @Get('tickets')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'MANAGER', 'KITCHEN')
  getKitchenTickets() {
    return this.kds.getKitchenTickets();
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'MANAGER', 'KITCHEN')
  @Patch('tickets/:orderId/status')
  updateTicketStatus(
    @Param('orderId') orderId: string,
    @Body() body: { status: string },
    @Req() req: Request & { user?: { id?: string } },
  ) {
    return this.kds.updateTicketStatus(orderId, body.status, req.user?.id);
  }

  @Get('tickets/:orderId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'MANAGER', 'KITCHEN')
  getTicket(@Param('orderId') orderId: string) {
    return this.kds.getTicketById(orderId);
  }
}

