import { Injectable, NotFoundException } from '@nestjs/common';
import { db } from '../../db';
import { ingredients, menu_items, menu_item_ingredients } from '../../db/schema';
import { eq, and, gte, lt, asc } from 'drizzle-orm';

export interface Ingredient {
  id: string;
  name: string;
  unit: string;
  current_stock: number;
  min_threshold: number;
  cost_per_unit: number;
}

@Injectable()
export class InventoryService {
  async getIngredients() {
    return db.select().from(ingredients).orderBy(asc(ingredients.name));
  }

  async createIngredient(data: {
    name: string;
    unit: string;
    current_stock: number;
    min_threshold: number;
    cost_per_unit: number;
  }) {
    return db.insert(ingredients).values({
      name: data.name,
      unit: data.unit,
      current_stock: data.current_stock.toString(),
      min_threshold: data.min_threshold.toString(),
      cost_per_unit: data.cost_per_unit.toString(),
    }).returning();
  }

  async updateStock(id: string, quantity: number, operation: 'add' | 'subtract') {
    const [ingredient] = await db.select().from(ingredients).where(eq(ingredients.id, id)).limit(1);
    if (!ingredient) {
      throw new NotFoundException('Ingredient not found');
    }

    const currentStock = Number(ingredient.current_stock);
    const newStock = operation === 'add'
      ? currentStock + quantity
      : Math.max(0, currentStock - quantity);

    const [updated] = await db.update(ingredients).set({ current_stock: newStock.toString() }).where(eq(ingredients.id, id)).returning();

    // Auto-flag menu items as SOLD OUT if ingredients are depleted
    await this.checkAndUpdateMenuAvailability();

    return updated;
  }

  async checkMenuAvailability() {
    return db.select().from(menu_items).where(eq(menu_items.is_available, true));
  }

  async checkAndUpdateMenuAvailability() {
    // Get all menu items with their ingredients
    const menuItemIngredients = await db.select({
      menu_item_id: menu_item_ingredients.menu_item_id,
      ingredient_id: menu_item_ingredients.ingredient_id,
      quantity_needed: menu_item_ingredients.quantity_needed,
    }).from(menu_item_ingredients);

    // Group by menu_item_id
    const itemIngredientMap: Record<string, any[]> = {};
    for (const mi of menuItemIngredients) {
      if (!itemIngredientMap[mi.menu_item_id]) {
        itemIngredientMap[mi.menu_item_id] = [];
      }
      itemIngredientMap[mi.menu_item_id].push(mi);
    }

    // Get all ingredient stock levels
    const allIngredients = await db.select({
      id: ingredients.id,
      current_stock: ingredients.current_stock,
    }).from(ingredients);

    const ingredientStockMap: Record<string, number> = {};
    for (const ing of allIngredients) {
      ingredientStockMap[ing.id] = Number(ing.current_stock);
    }

    // Check each menu item
    const itemsToDisable: string[] = [];
    const itemsToEnable: string[] = [];

    for (const [menuItemId, ingredientsList] of Object.entries(itemIngredientMap)) {
      let hasInsufficientStock = false;
      for (const ii of ingredientsList) {
        const stock = ingredientStockMap[ii.ingredient_id] || 0;
        const needed = Number(ii.quantity_needed);
        if (stock < needed) {
          hasInsufficientStock = true;
          break;
        }
      }

      if (hasInsufficientStock) {
        itemsToDisable.push(menuItemId);
      } else {
        itemsToEnable.push(menuItemId);
      }
    }

    // Update menu items
    for (const itemId of itemsToDisable) {
      await db.update(menu_items).set({ is_available: false }).where(eq(menu_items.id, itemId));
    }

    for (const itemId of itemsToEnable) {
      await db.update(menu_items).set({ is_available: true }).where(eq(menu_items.id, itemId));
    }

    return { disabled: itemsToDisable.length, enabled: itemsToEnable.length };
  }
}
