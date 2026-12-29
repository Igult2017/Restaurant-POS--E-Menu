import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  Res,
  UseGuards,
  Req,
} from '@nestjs/common';
import { PaymentsService } from './payments.service';
import { Response } from 'express';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe';
import { InitiatePaymentSchema } from '../../common/validation/schemas';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Request } from 'express';

@Controller('payments')
export class PaymentsController {
  constructor(private payments: PaymentsService) {}

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'MANAGER', 'CASHIER')
  @Post('initiate/:orderId')
  initiatePayment(
    @Param('orderId') orderId: string,
    @Body(new ZodValidationPipe(InitiatePaymentSchema)) body: any,
    @Req() req: Request & { user?: { id?: string } },
  ) {
    return this.payments.initiatePayment(orderId, body, req.user?.id);
  }

  @Post('webhooks/pesapal/ipn')
  async handlePesapalIPN(@Body() payload: any, @Res() res: Response) {
    try {
      await this.payments.handleIPN(payload);
      res.status(200).send('OK');
    } catch (err) {
      console.error('IPN error:', err);
      res.status(200).send('OK');
    }
  }

  @Get('webhooks/pesapal/ipn')
  handlePesapalIPNGet(@Res() res: Response) {
    res.status(200).send('OK');
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'MANAGER', 'CASHIER')
  @Post('cash/:orderId')
  recordCashPayment(@Param('orderId') orderId: string, @Body() body: { amount: number }) {
    return this.payments.recordCashPayment(orderId, body.amount);
  }
}

