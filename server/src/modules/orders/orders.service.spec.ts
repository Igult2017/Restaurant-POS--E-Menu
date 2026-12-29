import { describe, it, expect, vi, beforeEach } from 'vitest';
import { OrdersService } from './orders.service';

const createMockQB = vi.hoisted(() => {
  const obj: any = {};
  const chain = vi.fn().mockReturnValue(obj);
  obj.select = chain;
  obj.from = chain;
  obj.where = chain;
  obj.orderBy = chain;
  obj.offset = chain;
  obj.for = chain;
  obj.innerJoin = chain;
  obj.groupBy = chain;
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
vi.mock('drizzle-orm', () => ({
  eq: vi.fn(), and: vi.fn(), gte: vi.fn(), lt: vi.fn(),
  desc: vi.fn(), asc: vi.fn(), count: vi.fn(), sum: vi.fn(), avg: vi.fn(), sql: vi.fn(),
}));

describe('OrdersService', () => {
  let ordersService: OrdersService;

  beforeEach(() => {
    vi.clearAllMocks();
    const mockKdsGateway = {
      emitOrderCreated: vi.fn(),
      emitOrderStatusChanged: vi.fn(),
      emitOrderUpdate: vi.fn(),
    };
    ordersService = new OrdersService(mockKdsGateway as any);
  });

  describe('createOrder', () => {
    const mockMenuItem = { id: 'item-1', name: 'Grilled Tilapia', price_kes: '1450.00', tax_rate_pct: '16.00', is_available: true };
    const mockOrder = { id: 'order-1', order_number: 'ORD-123', status: 'PENDING_PAYMENT' };

    it('should throw if item unavailable', async () => {
      createMockQB.limit.mockResolvedValueOnce([{ ...mockMenuItem, is_available: false }]);
      await expect(ordersService.createOrder({
        channel: 'WEB', order_type: 'DINE_IN',
        items: [{ menu_item_id: 'item-1', quantity: 1 }],
      }, 'cashier-1')).rejects.toThrow('is unavailable');
    });

    it('should throw if menu item not found', async () => {
      createMockQB.limit.mockResolvedValueOnce([]);
      await expect(ordersService.createOrder({
        channel: 'WEB', order_type: 'DINE_IN',
        items: [{ menu_item_id: 'nonexistent', quantity: 1 }],
      }, 'cashier-1')).rejects.toThrow('not found');
    });

    it('should create order when items are valid', async () => {
      createMockQB.limit.mockResolvedValueOnce([mockMenuItem]);
      createMockQB.returning.mockResolvedValueOnce([mockOrder]);
      const result = await ordersService.createOrder({
        channel: 'WEB', order_type: 'DINE_IN',
        items: [{ menu_item_id: 'item-1', quantity: 2 }],
      }, 'cashier-1');
      expect(result).toBeDefined();
    });
  });
});
