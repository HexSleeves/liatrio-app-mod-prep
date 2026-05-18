import { Injectable, NotFoundException } from '@nestjs/common';
import type { CreateSpotInput, SpotStatus } from '@repo/shared';
import { eq } from 'drizzle-orm';
import { DatabaseService } from '../../database/database.service';
import { spots } from '../../database/schema';

@Injectable()
export class SpotsService {
  constructor(private readonly database: DatabaseService) {}

  async create(input: CreateSpotInput) {
    const [row] = await this.database.db
      .insert(spots)
      .values({ bayId: input.bayId, spotNumber: input.spotNumber })
      .returning();
    return row;
  }

  async list(availableOnly: boolean | undefined) {
    if (availableOnly) {
      return this.database.db
        .select()
        .from(spots)
        .where(eq(spots.status, 'available'));
    }
    return this.database.db.select().from(spots);
  }

  async findById(id: string) {
    const [row] = await this.database.db
      .select()
      .from(spots)
      .where(eq(spots.id, id));
    if (!row) {
      throw new NotFoundException(`spot ${id} not found`);
    }
    return row;
  }

  async updateStatus(id: string, status: SpotStatus) {
    const [row] = await this.database.db
      .update(spots)
      .set({ status })
      .where(eq(spots.id, id))
      .returning();
    if (!row) {
      throw new NotFoundException(`spot ${id} not found`);
    }
    return row;
  }
}
