import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ReservationsService } from './reservations.service';

const createMockQB = vi.hoisted(() => {
  const obj: any = {};
  const chain = vi.fn().mockReturnValue(obj);
  obj.select = chain;
  obj.from = chain;
  obj.where = chain;
  obj.orderBy = chain;
  obj.offset = chain;
  obj.for = chain;
  obj.insert = chain;
  obj.update = chain;
  obj.delete = chain;
  obj.values = chain;
  obj.set = chain;
  obj.limit = vi.fn().mockResolvedValue([]);
  obj.returning = vi.fn().mockResolvedValue([]);
  return obj;
});

vi.mock('../../db', () => ({
  db: {
    select: vi.fn().mockReturnValue(createMockQB),
    insert: vi.fn().mockReturnValue(createMockQB),
    update: vi.fn().mockReturnValue(createMockQB),
    delete: vi.fn().mockReturnValue(createMockQB),
    transaction: vi.fn(async (fn: any) => fn(createMockQB)),
  },
}));

describe('ReservationsService', () => {
  let service: ReservationsService;

  beforeEach(() => {
    vi.clearAllMocks();
    service = new ReservationsService();
  });

  describe('checkAvailability', () => {
    it('should return available when no conflicting reservations', async () => {
      createMockQB.limit.mockResolvedValueOnce([]);
      const result = await service.checkAvailability('table-1', new Date('2026-12-29T19:00:00Z'), 120);
      expect(result.available).toBe(true);
    });

    it('should return unavailable when conflicting reservation exists', async () => {
      createMockQB.limit.mockResolvedValueOnce([{ id: 'res-1' }]);
      const result = await service.checkAvailability('table-1', new Date('2026-12-29T19:00:00Z'), 120);
      expect(result.available).toBe(false);
    });
  });

  describe('createReservation', () => {
    const mockTable = { id: 'table-1', label: 'Table 5', capacity: 4, zone: 'Main', is_active: true };

    it('should reject party size exceeding table capacity', async () => {
      createMockQB.limit.mockResolvedValueOnce([mockTable]);
      await expect(service.createReservation({
        customer_id: 'customer-1', table_id: 'table-1', party_size: 6,
        reserved_for: new Date('2026-12-29T19:00:00Z'),
      })).rejects.toThrow('exceeds table capacity');
    });

    it('should create reservation when table is available', async () => {
      createMockQB.limit
        .mockResolvedValueOnce([mockTable])  // table lookup (happens first)
        .mockResolvedValueOnce([])   // outer checkAvailability
        .mockResolvedValueOnce([]);  // inner checkAvailability

      createMockQB.returning.mockResolvedValueOnce([{
        id: 'res-1', customer_id: 'customer-1', table_id: 'table-1',
        party_size: 4, status: 'PENDING',
      }]);

      const result = await service.createReservation({
        customer_id: 'customer-1', table_id: 'table-1', party_size: 4,
        reserved_for: new Date('2026-12-29T19:00:00Z'),
      });

      expect(result[0].status).toBe('PENDING');
      expect(result[0].party_size).toBe(4);
    });
  });
});
