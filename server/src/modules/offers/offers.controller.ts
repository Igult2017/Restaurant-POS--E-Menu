import {
  Controller,
  Get,
  Post,
  Put,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { OffersService } from './offers.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { RolesGuard } from '../../common/guards/roles.guard';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe';
import { CreateOfferSchema, UpdateOfferSchema } from '../../common/validation/schemas';

@Controller('offers')
export class OffersController {
  constructor(private offers: OffersService) {}

  @Get()
  getAll() {
    return this.offers.getAll();
  }

  @Get('active')
  getActive() {
    return this.offers.getActive();
  }

  @Get(':id')
  getById(@Param('id') id: string) {
    return this.offers.getById(id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'MANAGER')
  @Post()
  create(
    @Body(new ZodValidationPipe(CreateOfferSchema)) body: any,
  ) {
    return this.offers.create(body);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'MANAGER')
  @Put(':id')
  update(@Param('id') id: string, @Body(new ZodValidationPipe(UpdateOfferSchema)) body: any) {
    return this.offers.update(id, body);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Delete(':id')
  delete(@Param('id') id: string) {
    return this.offers.delete(id);
  }

  @Get('validate/:code')
  validateCode(
    @Param('code') code: string,
    @Query('amount') amount?: string,
  ) {
    return this.offers.validateCode(code, amount ? parseFloat(amount) : 0);
  }
}

