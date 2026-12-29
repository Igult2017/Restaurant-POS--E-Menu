import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { db } from '../../db';
import { offers } from '../../db/schema';
import { eq, and, gte, lt, desc } from 'drizzle-orm';

@Injectable()
export class OffersService {
  async getAll() {
    return db.select().from(offers).orderBy(desc(offers.created_at));
  }

  async getById(id: string) {
    const [offer] = await db.select().from(offers).where(eq(offers.id, id)).limit(1);
    if (!offer) {
      throw new NotFoundException('Offer not found');
    }
    return offer;
  }

  async getActive() {
    const now = new Date();
    return db.select().from(offers).where(
      and(
        eq(offers.is_active, true),
        gte(offers.starts_at, now),
        lt(offers.ends_at, now)
      )
    );
  }

  async create(data: {
    title: string;
    code: string;
    discount_type: string;
    value: number;
    min_order_kes?: number;
    starts_at: Date;
    ends_at: Date;
    usage_limit?: number;
  }) {
    const [existing] = await db.select().from(offers).where(eq(offers.code, data.code)).limit(1);
    if (existing) {
      throw new BadRequestException('Offer code already exists');
    }

    return db.insert(offers).values({
      title: data.title,
      code: data.code,
      discount_type: data.discount_type,
      value: data.value.toString(),
      min_order_kes: data.min_order_kes?.toString(),
      starts_at: data.starts_at,
      ends_at: data.ends_at,
      usage_limit: data.usage_limit,
      is_active: true,
    }).returning();
  }

  async update(id: string, data: Partial<{
    title: string;
    code: string;
    discount_type: string;
    value: number;
    min_order_kes: number;
    starts_at: Date;
    ends_at: Date;
    usage_limit: number;
    is_active: boolean;
  }>) {
    const [existing] = await db.select().from(offers).where(eq(offers.id, id)).limit(1);
    if (!existing) {
      throw new NotFoundException('Offer not found');
    }

    return db.update(offers).set(data as any).where(eq(offers.id, id)).returning();
  }

  async delete(id: string) {
    const [existing] = await db.select().from(offers).where(eq(offers.id, id)).limit(1);
    if (!existing) {
      throw new NotFoundException('Offer not found');
    }

    return db.delete(offers).where(eq(offers.id, id)).returning();
  }

  async validateCode(code: string, orderAmount: number) {
    const [offer] = await db.select().from(offers).where(eq(offers.code, code)).limit(1);
    if (!offer || !offer.is_active) {
      throw new NotFoundException('Offer code not found or inactive');
    }

    const now = new Date();
    if (offer.starts_at > now || offer.ends_at < now) {
      throw new BadRequestException('Offer is not currently active');
    }

    if (offer.min_order_kes && Number(offer.min_order_kes) > orderAmount) {
      throw new BadRequestException(`Minimum order amount of KES ${offer.min_order_kes} required`);
    }

    if (offer.usage_limit && offer.usage_count >= offer.usage_limit) {
      throw new BadRequestException('Offer usage limit reached');
    }

    let discount = 0;
    if (offer.discount_type === 'PERCENT') {
      discount = orderAmount * (Number(offer.value) / 100);
    } else {
      discount = Number(offer.value);
    }

    return {
      offer_id: offer.id,
      discount_kes: discount,
    };
  }
}
