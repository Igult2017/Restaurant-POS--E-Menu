import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { db } from '../../db';
import { menu_categories, menu_items, menu_item_modifiers } from '../../db/schema/menu';
import { eq, and, desc, asc, SQL } from 'drizzle-orm';

@Injectable()
export class MenuService {
  async getCategories() {
    return db.select().from(menu_categories).where(eq(menu_categories.is_active, true)).orderBy(asc(menu_categories.sort_order));
  }

  async getItems(categoryId?: string, availableOnly = true) {
    const conditions: SQL[] = [];
    if (categoryId) {
      conditions.push(eq(menu_items.category_id, categoryId));
    }
    if (availableOnly) {
      conditions.push(eq(menu_items.is_available, true));
    }

    const items = await db.select()
      .from(menu_items)
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(asc(menu_items.name));

    // Join modifiers for each item
    const itemsWithModifiers = await Promise.all(items.map(async (item) => {
      const modifiers = await db.select()
        .from(menu_item_modifiers)
        .where(eq(menu_item_modifiers.menu_item_id, item.id));
      return { ...item, modifiers };
    }));

    return itemsWithModifiers;
  }

  async getItemById(id: string) {
    const [item] = await db.select()
      .from(menu_items)
      .where(eq(menu_items.id, id))
      .limit(1);
    if (!item) {
      throw new NotFoundException('Menu item not found');
    }

    const modifiers = await db.select()
      .from(menu_item_modifiers)
      .where(eq(menu_item_modifiers.menu_item_id, id));

    return { ...item, modifiers };
  }

  async createItem(data: {
    category_id: string;
    name: string;
    description?: string;
    price_kes: number;
    cost_kes?: number;
    tax_rate_pct?: number;
    image_url?: string;
    prep_time_mins?: number;
    tags?: any[];
  }) {
    const [item] = await db.insert(menu_items).values({
      category_id: data.category_id,
      name: data.name,
      description: data.description,
      price_kes: data.price_kes.toString(),
      cost_kes: data.cost_kes?.toString(),
      tax_rate_pct: (data.tax_rate_pct ?? 0).toString(),
      image_url: data.image_url,
      prep_time_mins: data.prep_time_mins ?? 15,
      tags: data.tags ?? [],
    }).returning();
    return item;
  }

  async updateItem(id: string, data: Partial<{
    name: string;
    description: string;
    price_kes: number;
    cost_kes: number;
    tax_rate_pct: number;
    image_url: string;
    is_available: boolean;
    prep_time_mins: number;
    tags: any[];
  }>) {
    const [existing] = await db.select().from(menu_items).where(eq(menu_items.id, id)).limit(1);
    if (!existing) {
      throw new NotFoundException('Menu item not found');
    }

    const [item] = await db.update(menu_items).set(data as any).where(eq(menu_items.id, id)).returning();
    return item;
  }

  async toggleAvailability(id: string, isAvailable: boolean) {
    const [existing] = await db.select().from(menu_items).where(eq(menu_items.id, id)).limit(1);
    if (!existing) {
      throw new NotFoundException('Menu item not found');
    }

    return db.update(menu_items).set({ is_available: isAvailable }).where(eq(menu_items.id, id));
  }

  async deleteItem(id: string) {
    const [existing] = await db.select().from(menu_items).where(eq(menu_items.id, id)).limit(1);
    if (!existing) {
      throw new NotFoundException('Menu item not found');
    }

    return db.delete(menu_items).where(eq(menu_items.id, id));
  }

  async createCategory(data: { name: string; sort_order?: number }) {
    return db.insert(menu_categories).values({
      name: data.name,
      sort_order: data.sort_order ?? 0,
    }).returning();
  }

  async updateCategory(id: string, data: Partial<{ name: string; sort_order: number; is_active: boolean }>) {
    return db.update(menu_categories).set(data as any).where(eq(menu_categories.id, id)).returning();
  }

  async deleteCategory(id: string) {
    return db.delete(menu_categories).where(eq(menu_categories.id, id)).returning();
  }

  async getItemModifiers(itemId: string) {
    return db.select()
      .from(menu_item_modifiers)
      .where(eq(menu_item_modifiers.menu_item_id, itemId));
  }

  async createModifier(itemId: string, data: {
    group_name: string;
    option_name: string;
    price_delta_kes: number;
  }) {
    return db.insert(menu_item_modifiers).values({
      menu_item_id: itemId,
      group_name: data.group_name,
      option_name: data.option_name,
      price_delta_kes: data.price_delta_kes.toString(),
    }).returning();
  }

  async updateModifier(modifierId: string, data: Partial<{
    group_name: string;
    option_name: string;
    price_delta_kes: number;
  }>) {
    return db.update(menu_item_modifiers).set(data as any).where(eq(menu_item_modifiers.id, modifierId)).returning();
  }

  async deleteModifier(modifierId: string) {
    return db.delete(menu_item_modifiers).where(eq(menu_item_modifiers.id, modifierId)).returning();
  }
}
