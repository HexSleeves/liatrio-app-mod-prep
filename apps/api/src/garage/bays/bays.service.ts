import {
  ConflictException,
  Injectable,
  NotFoundException
} from '@nestjs/common';
import type { CreateBayInput } from '@repo/shared';
import { eq } from 'drizzle-orm';
import { DatabaseService } from '../../database/database.service';
import { bays } from '../../database/schema';

const UNIQUE_VIOLATION = '23505';
const FK_VIOLATION = '23503';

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
      if (code === UNIQUE_VIOLATION) {
        throw new ConflictException(
          `bay ${input.label} already exists on this floor`
        );
      }
      if (code === FK_VIOLATION) {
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

function pgErrorCode(error: unknown): string | undefined {
  if (typeof error === 'object' && error !== null && 'code' in error) {
    const code = (error as { code: unknown }).code;
    return typeof code === 'string' ? code : undefined;
  }
  return undefined;
}
