import {
  ConflictException,
  Injectable,
  NotFoundException
} from '@nestjs/common';
import type { CreateBayInput } from '@repo/shared';
import { eq } from 'drizzle-orm';
import {
  PG_FK_VIOLATION,
  PG_UNIQUE_VIOLATION,
  pgErrorCode
} from '../../common/pg-error';
import { DatabaseService } from '../../database/database.service';
import { bays } from '../../database/schema';

@Injectable()
export class BaysService {
  constructor(private readonly database: DatabaseService) {}

  async create(input: CreateBayInput) {
    try {
      const [row] = await this.database.db
        .insert(bays)
        .values({ floorId: input.floorId, label: input.label })
        .returning();
      return row;
    } catch (error) {
      const code = pgErrorCode(error);
      if (code === PG_UNIQUE_VIOLATION) {
        throw new ConflictException(
          `bay ${input.label} already exists on this floor`
        );
      }
      if (code === PG_FK_VIOLATION) {
        throw new NotFoundException(`floor ${input.floorId} not found`);
      }
      throw error;
    }
  }

  list(floorId: string | undefined) {
    if (floorId) {
      return this.database.db
        .select()
        .from(bays)
        .where(eq(bays.floorId, floorId));
    }
    return this.database.db.select().from(bays);
  }
}
