import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { DatabaseService } from '../src/database/database.service';
import { bays, floors, parkingSessions, spots } from '../src/database/schema';

describe('Parking (e2e)', () => {
  let app: INestApplication;
  let database: DatabaseService;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule]
    }).compile();

    app = moduleRef.createNestApplication();
    await app.init();
    database = app.get(DatabaseService);
  });

  beforeEach(async () => {
    await database.db.delete(parkingSessions);
    await database.db.delete(spots);
    await database.db.delete(bays);
    await database.db.delete(floors);
  });

  afterAll(async () => {
    await app.close();
  });

  it('runs the full check-in / check-out flow', async () => {
    const server = app.getHttpServer();

    const floor = await request(server)
      .post('/floors')
      .send({ number: 1, label: 'Ground' })
      .expect(201);

    const bay = await request(server)
      .post('/bays')
      .send({ floorId: floor.body.id, label: 'A' })
      .expect(201);

    const spot = await request(server)
      .post('/spots')
      .send({ bayId: bay.body.id, spotNumber: 'A01' })
      .expect(201);

    const availableBeforeCheckIn = await request(server)
      .get('/spots?available=true')
      .expect(200);
    expect(availableBeforeCheckIn.body).toEqual(
      expect.arrayContaining([expect.objectContaining({ id: spot.body.id })])
    );

    const checkIn = await request(server)
      .post('/cars/check-in')
      .send({ licensePlate: 'abc-123', spotId: spot.body.id })
      .expect(201);
    expect(checkIn.body.licensePlate).toBe('ABC-123');
    expect(checkIn.body.checkedOutAt).toBeNull();

    const availableAfterCheckIn = await request(server)
      .get('/spots?available=true')
      .expect(200);
    expect(
      availableAfterCheckIn.body.find(
        (row: { id: string }) => row.id === spot.body.id
      )
    ).toBeUndefined();

    await request(server)
      .post('/cars/check-in')
      .send({ licensePlate: 'XYZ-999', spotId: spot.body.id })
      .expect(409);

    const checkOut = await request(server)
      .post('/cars/check-out')
      .send({ licensePlate: 'abc-123' })
      .expect(200);
    expect(checkOut.body.checkedOutAt).not.toBeNull();

    const availableAfterCheckOut = await request(server)
      .get('/spots?available=true')
      .expect(200);
    expect(availableAfterCheckOut.body).toEqual(
      expect.arrayContaining([expect.objectContaining({ id: spot.body.id })])
    );

    await request(server)
      .post('/cars/check-out')
      .send({ licensePlate: 'abc-123' })
      .expect(409);
  });

  it('rejects invalid payloads with 400', async () => {
    await request(app.getHttpServer())
      .post('/floors')
      .send({ number: 'not-a-number' })
      .expect(400);

    await request(app.getHttpServer())
      .post('/spots')
      .send({ bayId: 'not-a-uuid', spotNumber: 'A01' })
      .expect(400);
  });
});
