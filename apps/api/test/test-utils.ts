import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { DatabaseService } from '../src/database/database.service';
import { bays, floors, parkingSessions, spots } from '../src/database/schema';

export type TestHarness = {
  app: INestApplication;
  database: DatabaseService;
  http: () => ReturnType<typeof request>;
  server: () => unknown;
  truncate: () => Promise<void>;
};

export async function bootTestApp(): Promise<TestHarness> {
  const moduleRef = await Test.createTestingModule({
    imports: [AppModule]
  }).compile();

  const app = moduleRef.createNestApplication();
  await app.init();
  const database = app.get(DatabaseService);

  return {
    app,
    database,
    http: () => request(app.getHttpServer()),
    server: () => app.getHttpServer(),
    async truncate() {
      await database.db.delete(parkingSessions);
      await database.db.delete(spots);
      await database.db.delete(bays);
      await database.db.delete(floors);
    }
  };
}

export const UNKNOWN_UUID = '00000000-0000-0000-0000-000000000000';

export async function seedFloor(
  harness: TestHarness,
  number = 1,
  label: string | null = 'Ground'
) {
  const body = label === null ? { number } : { number, label };
  const res = await request(harness.app.getHttpServer())
    .post('/floors')
    .send(body)
    .expect(201);
  return res.body as {
    id: string;
    number: number;
    label: string | null;
    createdAt: string;
  };
}

export async function seedBay(
  harness: TestHarness,
  floorId: string,
  label = 'A'
) {
  const res = await request(harness.app.getHttpServer())
    .post('/bays')
    .send({ floorId, label })
    .expect(201);
  return res.body as {
    id: string;
    floorId: string;
    label: string;
    createdAt: string;
  };
}

export async function seedSpot(
  harness: TestHarness,
  bayId: string,
  spotNumber = 'A-01'
) {
  const res = await request(harness.app.getHttpServer())
    .post('/spots')
    .send({ bayId, spotNumber })
    .expect(201);
  return res.body as {
    id: string;
    spotNumber: string;
    status: 'available' | 'occupied';
    bay: { id: string; label: string };
    floor: { id: string; number: number; label: string | null };
    createdAt: string;
  };
}
