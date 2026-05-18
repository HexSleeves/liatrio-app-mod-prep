import {
  ConflictException,
  Injectable,
  NotFoundException
} from '@nestjs/common';
import type { CheckInInput, CheckOutInput } from '@repo/shared';
import { and, asc, eq, isNull } from 'drizzle-orm';
import { DatabaseService } from '../database/database.service';
import { bays, floors, parkingSessions, spots } from '../database/schema';

const UNIQUE_VIOLATION = '23505';
const ACTIVE_SPOT_CONSTRAINT = 'parking_sessions_active_spot_unique';
const ACTIVE_PLATE_CONSTRAINT = 'parking_sessions_active_plate_unique';

type DbTx = Parameters<Parameters<DatabaseService['db']['transaction']>[0]>[0];

type LockedSpot = typeof spots.$inferSelect;

@Injectable()
export class ParkingService {
  constructor(private readonly database: DatabaseService) {}

  async checkIn(input: CheckInInput) {
    return this.database.db.transaction(async (tx) => {
      const spot = input.spotId
        ? await lockSpotById(tx, input.spotId)
        : await lockNextAvailableSpot(tx);

      if (!spot) {
        if (input.spotId) {
          throw new NotFoundException(`spot ${input.spotId} not found`);
        }
        throw new ConflictException('no available parking spots');
      }

      if (spot.status === 'occupied') {
        throw new ConflictException(`spot ${spot.id} is already occupied`);
      }

      let session;
      try {
        [session] = await tx
          .insert(parkingSessions)
          .values({ licensePlate: input.licensePlate, spotId: spot.id })
          .returning();
      } catch (error) {
        if (pgErrorCode(error) === UNIQUE_VIOLATION) {
          const constraint = pgConstraintName(error);
          if (constraint === ACTIVE_SPOT_CONSTRAINT) {
            throw new ConflictException(`spot ${spot.id} is already occupied`);
          }
          if (constraint === ACTIVE_PLATE_CONSTRAINT) {
            throw new ConflictException(
              `license plate ${input.licensePlate} is already checked in`
            );
          }
        }
        throw error;
      }

      await tx
        .update(spots)
        .set({ status: 'occupied' })
        .where(eq(spots.id, spot.id));

      return session;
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

async function lockSpotById(
  tx: DbTx,
  spotId: string
): Promise<LockedSpot | undefined> {
  const [spot] = await tx
    .select()
    .from(spots)
    .where(eq(spots.id, spotId))
    .for('update');
  return spot;
}

async function lockNextAvailableSpot(
  tx: DbTx
): Promise<LockedSpot | undefined> {
  const [row] = await tx
    .select({ spot: spots })
    .from(spots)
    .innerJoin(bays, eq(bays.id, spots.bayId))
    .innerJoin(floors, eq(floors.id, bays.floorId))
    .where(eq(spots.status, 'available'))
    .orderBy(asc(floors.number), asc(bays.label), asc(spots.spotNumber))
    .limit(1)
    .for('update', { of: spots, skipLocked: true });
  return row?.spot;
}

function pgErrorCode(error: unknown): string | undefined {
  if (typeof error === 'object' && error !== null && 'code' in error) {
    const code = (error as { code: unknown }).code;
    return typeof code === 'string' ? code : undefined;
  }
  return undefined;
}

function pgConstraintName(error: unknown): string | undefined {
  if (
    typeof error === 'object' &&
    error !== null &&
    'constraint_name' in error
  ) {
    const name = (error as { constraint_name: unknown }).constraint_name;
    if (typeof name === 'string') return name;
  }
  if (typeof error === 'object' && error !== null && 'constraint' in error) {
    const name = (error as { constraint: unknown }).constraint;
    if (typeof name === 'string') return name;
  }
  return undefined;
}
