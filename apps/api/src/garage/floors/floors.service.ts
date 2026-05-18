import { ConflictException, Injectable } from '@nestjs/common';
import type { CreateFloorInput } from '@repo/shared';
import { PG_UNIQUE_VIOLATION, pgErrorCode } from '../../common/pg-error';
import { DatabaseService } from '../../database/database.service';
import { floors } from '../../database/schema';

@Injectable()
export class FloorsService {
  constructor(private readonly database: DatabaseService) {}

  async create(input: CreateFloorInput) {
    try {
      const [row] = await this.database.db
        .insert(floors)
        .values({ number: input.number, label: input.label ?? null })
        .returning();
      return row;
    } catch (error) {
      if (pgErrorCode(error) === PG_UNIQUE_VIOLATION) {
        throw new ConflictException(
          `floor number ${input.number} already exists`
        );
      }
      throw error;
    }
  }

  list() {
    return this.database.db.select().from(floors);
  }
}
