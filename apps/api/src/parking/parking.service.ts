import {
  ConflictException,
  Injectable,
  NotFoundException
} from '@nestjs/common';
import type { CheckInInput, CheckOutInput } from '@repo/shared';
import { and, eq, isNull } from 'drizzle-orm';
import { DatabaseService } from '../database/database.service';
import { parkingSessions, spots } from '../database/schema';

const UNIQUE_VIOLATION = '23505';

@Injectable()
export class ParkingService {
  constructor(private readonly database: DatabaseService) {}

  async checkIn(input: CheckInInput) {
    return this.database.db.transaction(async (tx) => {
      const [spot] = await tx
        .select()
        .from(spots)
        .where(eq(spots.id, input.spotId))
        .for('update');

      if (!spot) {
        throw new NotFoundException(`spot ${input.spotId} not found`);
      }
      if (spot.status === 'occupied') {
        throw new ConflictException(`spot ${input.spotId} is already occupied`);
      }

      await tx
        .update(spots)
        .set({ status: 'occupied' })
        .where(eq(spots.id, spot.id));

      try {
        const [session] = await tx
          .insert(parkingSessions)
          .values({ licensePlate: input.licensePlate, spotId: spot.id })
          .returning();
        return session;
      } catch (error) {
        if (pgErrorCode(error) === UNIQUE_VIOLATION) {
          throw new ConflictException(
            `license plate ${input.licensePlate} is already checked in`
          );
        }
        throw error;
      }
    });
  }

  async checkOut(input: CheckOutInput) {
    return this.database.db.transaction(async (tx) => {
      const [session] = await tx
        .select()
        .from(parkingSessions)
        .where(
          and(
            eq(parkingSessions.licensePlate, input.licensePlate),
            isNull(parkingSessions.checkedOutAt)
          )
        )
        .for('update');

      if (!session) {
        throw new ConflictException(
          `no active session for plate ${input.licensePlate}`
        );
      }

      const [updated] = await tx
        .update(parkingSessions)
        .set({ checkedOutAt: new Date() })
        .where(eq(parkingSessions.id, session.id))
        .returning();

      await tx
        .update(spots)
        .set({ status: 'available' })
        .where(eq(spots.id, session.spotId));

      return updated;
    });
  }
}

function pgErrorCode(error: unknown): string | undefined {
  if (typeof error === 'object' && error !== null && 'code' in error) {
    const code = (error as { code: unknown }).code;
    return typeof code === 'string' ? code : undefined;
  }
  return undefined;
}
