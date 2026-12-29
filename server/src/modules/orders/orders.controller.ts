import {
  Controller,
  Post,
  Get,
  Patch,
  Body,
  Param,
  Query,
  UseGuards,
  Req,
} from '@nestjs/common';
import { Request } from 'express';
import { OrdersService } from './orders.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { RolesGuard } from '../../common/guards/roles.guard';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe';
import {
  CreateOrderSchema,
  UpdateOrderStatusSchema,
} from '../../common/validation/schemas';

@Controller('orders')
export class OrdersController {
  constructor(private orders: OrdersService) {}

  @Post()
  createOrder(
    @Body(new ZodValidationPipe(CreateOrderSchema)) body: any,
    @Req() req: Request & { user?: { id?: string; sub?: string } },
  ) {
    // Public endpoint: customers can create orders without auth
    // Staff with JWT get their ID as cashier_id
    const cashierId = req.user?.id || req.user?.sub || undefined;
    return this.orders.createOrder(body, cashierId);
  }

  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'MANAGER', 'CASHIER', 'KITCHEN')
  getOrders(
    @Query('status') status?: string,
    @Query('channel') channel?: string,
    @Query('cashier_id') cashier_id?: string,
    @Query('from') from?: string,
    @Query('to') to?: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.orders.getOrders({
      status,
      channel,
      cashier_id,
      from: from ? new Date(from) : undefined,
      to: to ? new Date(to) : undefined,
      page,
      limit,
    });
  }

  @Get(':id')
  getOrder(@Param('id') id: string) {
    return this.orders.getOrder(id);
  }

  @Get(':id/status')
  getOrderStatus(@Param('id') id: string) {
    return this.orders.getOrderStatus(id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'MANAGER', 'KITCHEN')
  @Patch(':id/status')
  updateOrderStatus(
    @Param('id') id: string,
    @Body(new ZodValidationPipe(UpdateOrderStatusSchema)) body: { status: string },
    @Req() req: Request & { user?: { id?: string; sub?: string } },
  ) {
    const userId = req.user?.id || req.user?.sub;
    if (!userId) {
      throw new Error('User not authenticated');
    }
    return this.orders.updateOrderStatus(id, body.status, userId);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'MANAGER')
  @Post(':orderId/items/:itemId/void')
  voidOrderItem(
    @Param('orderId') orderId: string,
    @Param('itemId') itemId: string,
    @Body() body: { reason: string },
    @Req() req: Request & { user?: { id?: string; sub?: string } },
  ) {
    const userId = req.user?.id || req.user?.sub;
    if (!userId) {
      throw new Error('User not authenticated');
    }
    return this.orders.voidOrderItem(orderId, itemId, body.reason, userId);
  }
}

