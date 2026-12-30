import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import { InventoryService } from './inventory.service';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe';
import { CreateIngredientSchema, UpdateStockSchema } from '../../common/validation/schemas';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { RolesGuard } from '../../common/guards/roles.guard';

@Controller('inventory')
export class InventoryController {
  constructor(private inventory: InventoryService) {}

  @Get('ingredients')
  getIngredients() {
    return this.inventory.getIngredients();
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'MANAGER')
  @Post('ingredients')
  createIngredient(
    @Body(new ZodValidationPipe(CreateIngredientSchema)) body: any,
  ) {
    return this.inventory.createIngredient(body);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'MANAGER')
  @Patch('ingredients/:id/stock')
  updateStock(
    @Param('id') id: string,
    @Body(new ZodValidationPipe(UpdateStockSchema)) body: { quantity: number; operation: 'add' | 'subtract' },
  ) {
    return this.inventory.updateStock(id, body.quantity, body.operation);
  }

  @Get('availability')
  checkMenuAvailability() {
    return this.inventory.checkMenuAvailability();
  }
}

