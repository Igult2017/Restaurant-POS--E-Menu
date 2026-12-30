import { Injectable } from '@nestjs/common';
import { db } from '../../db';
import { audit_logs } from '../../db/schema';

@Injectable()
export class AuditService {
  async log(
    userId: string | undefined,
    action: string,
    entityType: string,
    entityId: string,
    before?: Record<string, unknown>,
    after?: Record<string, unknown>,
  ) {
    await db.insert(audit_logs).values({
      user_id: userId,
      action,
      entity_type: entityType,
      entity_id: entityId,
      before_json: before ?? {},
      after_json: after ?? {},
    });
  }
}
