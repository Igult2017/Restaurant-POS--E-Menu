import {
  Controller,
  Post,
  Get,
  Patch,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ReservationsService } from './reservations.service';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe';
import { CreateReservationSchema } from '../../common/validation/schemas';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { RolesGuard } from '../../common/guards/roles.guard';

@Controller('reservations')
export class ReservationsController {
  constructor(private reservations: ReservationsService) {}

  @Post()
  createReservation(
    @Body(new ZodValidationPipe(CreateReservationSchema)) body: any,
  ) {
    return this.reservations.createReservation(body);
  }

  @Get('availability')
  checkAvailability(
    @Query('tableId') tableId: string,
    @Query('reservedFor') reservedFor: string,
    @Query('durationMins') durationMins?: number,
  ) {
    return this.reservations.checkAvailability(
      tableId,
      new Date(reservedFor),
      durationMins ?? 120,
    );
  }

  @Get('availability/day')
  getDayAvailability(@Query('date') date: string) {
    return this.reservations.getAvailability(date);
  }

  @Get()
  getReservations(
    @Query('status') status?: string,
    @Query('from') from?: string,
    @Query('to') to?: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.reservations.getReservations({
      status,
      from: from ? new Date(from) : undefined,
      to: to ? new Date(to) : undefined,
      page,
      limit,
    });
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'MANAGER')
  @Patch(':id/status')
  updateStatus(
    @Param('id') id: string,
    @Body() body: { status: string },
  ) {
    return this.reservations.updateReservationStatus(id, body.status);
  }
}

