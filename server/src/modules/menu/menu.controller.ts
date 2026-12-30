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
import { MenuService } from './menu.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { RolesGuard } from '../../common/guards/roles.guard';
import { ZodValidationPipe } from '../../common/pipes/zod-validation.pipe';
import { MenuItemSchema, ModifierSchema } from '../../common/validation/schemas';

@Controller('menu')
export class MenuController {
  constructor(private menu: MenuService) {}

  @Get('categories')
  getCategories() {
    return this.menu.getCategories();
  }

  @Get('items')
  getItems(@Query('categoryId') categoryId?: string, @Query('available') available = 'true') {
    return this.menu.getItems(categoryId, available === 'true');
  }

  @Get('items/:id')
  getItem(@Param('id') id: string) {
    return this.menu.getItemById(id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'MANAGER')
  @Post('items')
  createItem(
    @Body(new ZodValidationPipe(MenuItemSchema)) body: any,
  ) {
    return this.menu.createItem(body);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'MANAGER')
  @Put('items/:id')
  updateItem(@Param('id') id: string, @Body() body: any) {
    return this.menu.updateItem(id, body);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'MANAGER')
  @Patch('items/:id/availability')
  toggleAvailability(@Param('id') id: string, @Body() body: { is_available: boolean }) {
    return this.menu.toggleAvailability(id, body.is_available);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Delete('items/:id')
  deleteItem(@Param('id') id: string) {
    return this.menu.deleteItem(id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'MANAGER')
  @Post('categories')
  createCategory(@Body() body: { name: string; sort_order?: number }) {
    return this.menu.createCategory(body);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'MANAGER')
  @Put('categories/:id')
  updateCategory(@Param('id') id: string, @Body() body: any) {
    return this.menu.updateCategory(id, body);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Delete('categories/:id')
  deleteCategory(@Param('id') id: string) {
    return this.menu.deleteCategory(id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'MANAGER')
  @Get('items/:itemId/modifiers')
  getItemModifiers(@Param('itemId') itemId: string) {
    return this.menu.getItemModifiers(itemId);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'MANAGER')
  @Post('items/:itemId/modifiers')
  createModifier(
    @Param('itemId') itemId: string,
    @Body(new ZodValidationPipe(ModifierSchema)) body: any,
  ) {
    return this.menu.createModifier(itemId, body);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'MANAGER')
  @Put('items/:itemId/modifiers/:modifierId')
  updateModifier(
    @Param('itemId') itemId: string,
    @Param('modifierId') modifierId: string,
    @Body(new ZodValidationPipe(ModifierSchema)) body: any,
  ) {
    return this.menu.updateModifier(modifierId, body);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Delete('items/:itemId/modifiers/:modifierId')
  deleteModifier(@Param('modifierId') modifierId: string) {
    return this.menu.deleteModifier(modifierId);
  }
}

