import { ConflictException, Injectable } from '@nestjs/common';
import type { CreateFloorInput } from '@repo/shared';
import { DatabaseService } from '../../database/database.service';
import { floors } from '../../database/schema';

const UNIQUE_VIOLATION = '23505';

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
      if (isUniqueViolation(error)) {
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

function isUniqueViolation(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    (error as { code: unknown }).code === UNIQUE_VIOLATION
  );
}
