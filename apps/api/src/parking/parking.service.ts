import {
  ConflictException,
  Injectable,
  NotFoundException
} from '@nestjs/common';
import type {
  CarLocationResponse,
  CheckInInput,
  CheckOutInput
} from '@repo/shared';
import { and, asc, eq, isNull } from 'drizzle-orm';
import {
  PG_UNIQUE_VIOLATION,
  pgConstraintName,
  pgErrorCode
} from '../common/pg-error';
import { env } from '../config/env';
import { DatabaseService } from '../database/database.service';
import { bays, floors, parkingSessions, spots } from '../database/schema';
import { calculateFee } from './rate';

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
        if (pgErrorCode(error) === PG_UNIQUE_VIOLATION) {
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

      if (!updated || !updated.checkedOutAt) {
        throw new ConflictException(
          `failed to finalize check-out for session ${session.id}`
        );
      }

      await tx
        .update(spots)
        .set({ status: 'available' })
        .where(eq(spots.id, session.spotId));

      const fee = calculateFee(
        updated.checkedInAt,
        updated.checkedOutAt,
        env.HOURLY_RATE_CENTS
      );

      return { ...updated, fee };
    });
  }

  async findActiveByPlate(licensePlate: string): Promise<CarLocationResponse> {
    const [row] = await this.database.db
      .select({
        session: parkingSessions,
        spot: spots,
        bay: bays,
        floor: floors
      })
      .from(parkingSessions)
      .innerJoin(spots, eq(spots.id, parkingSessions.spotId))
      .innerJoin(bays, eq(bays.id, spots.bayId))
      .innerJoin(floors, eq(floors.id, bays.floorId))
      .where(
        and(
          eq(parkingSessions.licensePlate, licensePlate),
          isNull(parkingSessions.checkedOutAt)
        )
      )
      .limit(1);

    if (!row) {
      throw new NotFoundException(
        `Active session for license plate "${licensePlate}" not found`
      );
    }

    return {
      id: row.session.id,
      licensePlate: row.session.licensePlate,
      checkedInAt: row.session.checkedInAt.toISOString(),
      spot: {
        id: row.spot.id,
        spotNumber: row.spot.spotNumber,
        status: row.spot.status,
        bay: {
          id: row.bay.id,
          label: row.bay.label,
          floor: {
            id: row.floor.id,
            number: row.floor.number,
            label: row.floor.label
          }
        }
      }
    };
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
