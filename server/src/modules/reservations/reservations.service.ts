import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { db } from '../../db';
import { reservations, restaurant_tables, customers } from '../../db/schema';
import { eq, and, gte, lt, lte, gt, or, sql } from 'drizzle-orm';

@Injectable()
export class ReservationsService {
  async checkAvailability(tableId: string, reservedFor: Date, durationMins: number) {
    const endTime = new Date(reservedFor.getTime() + durationMins * 60000);

    const conflicting = await db.select().from(reservations).where(
      and(
        eq(reservations.table_id, tableId),
        sql`${reservations.status} IN ('PENDING', 'CONFIRMED', 'SEATED')`,
        lt(reservations.reserved_for, endTime),
        or(
          and(
            gte(reservations.reserved_for, reservedFor),
            lt(reservations.reserved_for, endTime),
          ),
          and(
            lte(reservations.reserved_for, reservedFor),
            gt(reservations.reserved_for, new Date(reservedFor.getTime() - 60000)),
          ),
        ),
      ),
    ).limit(1);

    return { available: conflicting.length === 0 };
  }

  async createReservation(data: {
    customer_id: string;
    table_id: string;
    party_size: number;
    reserved_for: Date;
    duration_mins?: number;
    notes?: string;
  }) {
    return db.transaction(async (tx) => {
      // Lock the table row to prevent concurrent double-booking
      const [lockedTable] = await tx.select().from(restaurant_tables)
        .where(eq(restaurant_tables.id, data.table_id))
        .for('update')
        .limit(1);

      if (!lockedTable || !lockedTable.is_active) {
        throw new NotFoundException('Table not found or inactive');
      }

      if (data.party_size > lockedTable.capacity) {
        throw new BadRequestException('Party size exceeds table capacity');
      }

      const durationMins = data.duration_mins ?? 120;

      // Check for conflicts within the lock
      const endTime = new Date(data.reserved_for.getTime() + durationMins * 60000);
      const conflicting = await tx.select().from(reservations).where(
        and(
          eq(reservations.table_id, data.table_id),
          sql`${reservations.status} IN ('PENDING', 'CONFIRMED', 'SEATED')`,
          lt(reservations.reserved_for, endTime),
          or(
            and(
              gte(reservations.reserved_for, data.reserved_for),
              lt(reservations.reserved_for, endTime),
            ),
            and(
              lte(reservations.reserved_for, data.reserved_for),
              gt(reservations.reserved_for, new Date(data.reserved_for.getTime() - 60000)),
            ),
          ),
        ),
      ).limit(1);

      if (conflicting.length > 0) {
        throw new BadRequestException('Table is not available for the selected time');
      }

      return tx.insert(reservations).values({
        customer_id: data.customer_id,
        table_id: data.table_id,
        party_size: data.party_size,
        reserved_for: data.reserved_for,
        duration_mins: durationMins,
        status: 'PENDING',
        notes: data.notes,
      }).returning();
    });
  }

  async getReservations(filters: {
    status?: string;
    from?: Date;
    to?: Date;
    page?: number;
    limit?: number;
  }) {
    const conditions: any[] = [];
    if (filters.status) conditions.push(eq(reservations.status, filters.status));
    if (filters.from) conditions.push(gte(reservations.reserved_for, filters.from));
    if (filters.to) conditions.push(lt(reservations.reserved_for, filters.to));

    const page = filters.page ?? 1;
    const limit = Math.min(filters.limit ?? 20, 100);
    const offset = (page - 1) * limit;

    const [reservationsResult, totalResult] = await Promise.all([
      db.select().from(reservations).where(conditions.length > 0 ? and(...conditions) : undefined)
        .orderBy(reservations.reserved_for).offset(offset).limit(limit),
      db.select({ count: sql`count(*)` }).from(reservations).where(conditions.length > 0 ? and(...conditions) : undefined),
    ]);

    const total = Number(totalResult[0]?.count);
    return {
      reservations: reservationsResult,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async updateReservationStatus(id: string, status: string) {
    const [reservation] = await db.select().from(reservations).where(eq(reservations.id, id)).limit(1);
    if (!reservation) {
      throw new NotFoundException('Reservation not found');
    }

    return db.update(reservations).set({ status }).where(eq(reservations.id, id)).returning();
  }

  async getAvailability(date: string) {
    const targetDate = new Date(date);
    const endDate = new Date(targetDate.getTime() + 24 * 60 * 60000);

    const tables = await db.select().from(restaurant_tables).where(eq(restaurant_tables.is_active, true));
    const tableReservations = await db.select().from(reservations).where(
      and(
        gte(reservations.reserved_for, targetDate),
        lt(reservations.reserved_for, endDate),
        sql`${reservations.status} IN ('PENDING', 'CONFIRMED', 'SEATED')`,
      ),
    );

    const resByTable: Record<string, any[]> = {};
    for (const r of tableReservations) {
      if (!resByTable[r.table_id]) resByTable[r.table_id] = [];
      resByTable[r.table_id].push(r);
    }

    return tables.map((table) => ({
      table_id: table.id,
      label: table.label,
      capacity: table.capacity,
      zone: table.zone,
      reservations: resByTable[table.id] || [],
    }));
  }
}
