import { Injectable } from '@nestjs/common';
import { db } from '../../db';
import { reservations, customers } from '../../db/schema';

@Injectable()
export class CustomersService {
  async getCustomers() {
    const reservationsResult = await db.select().from(reservations);
    
    // Extract unique customers from reservations
    const customerMap = new Map<string, any>();
    for (const r of reservationsResult) {
      if (r.customer_id) {
        if (!customerMap.has(r.customer_id)) {
          customerMap.set(r.customer_id, {
            id: r.customer_id,
            name: null,
            phone_e164: null,
            email: null,
            orders_count: 0,
            total_spend: 0,
            marketing_opt_in: false,
          });
        }
        const c = customerMap.get(r.customer_id);
        c.orders_count = (c.orders_count || 0) + 1;
      }
    }

    // Fetch customer details
    const allCustomers = await db.select().from(customers);
    
    const result = Array.from(customerMap.values()).map((c: any) => {
      const detail = allCustomers.find((dc: any) => dc.id === c.id);
      return {
        ...c,
        name: detail?.name || null,
        phone_e164: detail?.phone_e164 || null,
        email: detail?.email || null,
        marketing_opt_in: detail?.marketing_opt_in || false,
      };
    });

    return result;
  }
}
