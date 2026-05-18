import {
  ConflictException,
  Injectable,
  NotFoundException
} from '@nestjs/common';
import type { CreateSpotInput, SpotResponse, SpotStatus } from '@repo/shared';
import { and, asc, eq, isNull } from 'drizzle-orm';
import {
  PG_FK_VIOLATION,
  PG_UNIQUE_VIOLATION,
  pgErrorCode
} from '../../common/pg-error';
import { DatabaseService } from '../../database/database.service';
import { bays, floors, parkingSessions, spots } from '../../database/schema';

type DbExecutor =
  | DatabaseService['db']
  | Parameters<Parameters<DatabaseService['db']['transaction']>[0]>[0];

@Injectable()
export class SpotsService {
  constructor(private readonly database: DatabaseService) {}

  async create(input: CreateSpotInput): Promise<SpotResponse> {
    try {
      const [row] = await this.database.db
        .insert(spots)
        .values({ bayId: input.bayId, spotNumber: input.spotNumber })
        .returning();
      if (!row) {
        throw new Error('failed to create spot');
      }
      return this.findById(row.id);
    } catch (error) {
      const code = pgErrorCode(error);
      if (code === PG_UNIQUE_VIOLATION) {
        throw new ConflictException(
          `spot ${input.spotNumber} already exists in bay ${input.bayId}`
        );
      }
      if (code === PG_FK_VIOLATION) {
        throw new NotFoundException(`bay ${input.bayId} not found`);
      }
      throw error;
    }
  }

  async list(availableOnly: boolean | undefined): Promise<SpotResponse[]> {
    const rows = await this.baseSelect(this.database.db)
      .where(availableOnly ? eq(spots.status, 'available') : undefined)
      .orderBy(asc(floors.number), asc(bays.label), asc(spots.spotNumber));
    return rows.map(toSpotResponse);
  }

  async findById(id: string): Promise<SpotResponse> {
    const [row] = await this.baseSelect(this.database.db).where(
      eq(spots.id, id)
    );
    if (!row) {
      throw new NotFoundException(`spot ${id} not found`);
    }
    return toSpotResponse(row);
  }

  async updateStatus(id: string, status: SpotStatus): Promise<SpotResponse> {
    return this.database.db.transaction(async (tx) => {
      const [spot] = await tx
        .select()
        .from(spots)
        .where(eq(spots.id, id))
        .for('update');
      if (!spot) {
        throw new NotFoundException(`spot ${id} not found`);
      }

      const [activeSession] = await tx
        .select()
        .from(parkingSessions)
        .where(
          and(
            eq(parkingSessions.spotId, id),
            isNull(parkingSessions.checkedOutAt)
          )
        )
        .for('update');

      if (status === 'occupied') {
        throw new ConflictException(
          'manual transition to occupied is not allowed; use POST /cars/check-in'
        );
      }

      if (activeSession) {
        await tx
          .update(parkingSessions)
          .set({ checkedOutAt: new Date() })
          .where(eq(parkingSessions.id, activeSession.id));
      }

      await tx.update(spots).set({ status }).where(eq(spots.id, id));

      const [row] = await this.baseSelect(tx).where(eq(spots.id, id));
      if (!row) {
        throw new NotFoundException(`spot ${id} not found`);
      }
      return toSpotResponse(row);
    });
  }

  private baseSelect(tx: DbExecutor) {
    return tx
      .select({
        id: spots.id,
        spotNumber: spots.spotNumber,
        status: spots.status,
        createdAt: spots.createdAt,
        bayId: bays.id,
        bayLabel: bays.label,
        floorId: floors.id,
        floorNumber: floors.number,
        floorLabel: floors.label
      })
      .from(spots)
      .innerJoin(bays, eq(bays.id, spots.bayId))
      .innerJoin(floors, eq(floors.id, bays.floorId));
  }
}

type SpotJoinRow = {
  id: string;
  spotNumber: string;
  status: SpotStatus;
  createdAt: Date;
  bayId: string;
  bayLabel: string;
  floorId: string;
  floorNumber: number;
  floorLabel: string | null;
};

function toSpotResponse(row: SpotJoinRow): SpotResponse {
  return {
    id: row.id,
    spotNumber: row.spotNumber,
    status: row.status,
    createdAt: row.createdAt.toISOString(),
    bay: {
      id: row.bayId,
      label: row.bayLabel
    },
    floor: {
      id: row.floorId,
      number: row.floorNumber,
      label: row.floorLabel
    }
  };
}
