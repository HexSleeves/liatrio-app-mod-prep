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

  async function seedSpot(spotNumber = 'A01') {
    const floor = await request(app.getHttpServer())
      .post('/floors')
      .send({ number: 1, label: 'Ground' })
      .expect(201);

    const bay = await request(app.getHttpServer())
      .post('/bays')
      .send({ floorId: floor.body.id, label: 'A' })
      .expect(201);

    const spot = await request(app.getHttpServer())
      .post('/spots')
      .send({ bayId: bay.body.id, spotNumber })
      .expect(201);

    return { floor: floor.body, bay: bay.body, spot: spot.body };
  }

  it('runs the full check-in / check-out flow with nested floor/bay shape', async () => {
    const server = app.getHttpServer();
    const { floor, bay, spot } = await seedSpot();

    expect(spot.floor).toEqual({ id: floor.id, number: 1, label: 'Ground' });
    expect(spot.bay).toEqual({ id: bay.id, label: 'A' });
    expect(spot.spotNumber).toBe('A01');
    expect(spot.status).toBe('available');

    const availableBefore = await request(server)
      .get('/spots?available=true')
      .expect(200);
    expect(availableBefore.body).toEqual(
      expect.arrayContaining([expect.objectContaining({ id: spot.id })])
    );

    const checkIn = await request(server)
      .post('/cars/check-in')
      .send({ licensePlate: 'abc-123', spotId: spot.id })
      .expect(201);
    expect(checkIn.body.licensePlate).toBe('ABC-123');
    expect(checkIn.body.spotId).toBe(spot.id);
    expect(checkIn.body.checkedOutAt).toBeNull();

    const occupied = await request(server).get(`/spots/${spot.id}`).expect(200);
    expect(occupied.body.status).toBe('occupied');

    await request(server)
      .post('/cars/check-in')
      .send({ licensePlate: 'XYZ-999', spotId: spot.id })
      .expect(409);

    const checkOut = await request(server)
      .post('/cars/check-out')
      .send({ licensePlate: 'abc-123' })
      .expect(200);
    expect(checkOut.body.checkedOutAt).not.toBeNull();

    await request(server)
      .post('/cars/check-out')
      .send({ licensePlate: 'abc-123' })
      .expect(409);

    const afterOut = await request(server).get(`/spots/${spot.id}`).expect(200);
    expect(afterOut.body.status).toBe('available');
  });

  it('auto-assigns the next available spot when spotId is omitted', async () => {
    const server = app.getHttpServer();
    const { spot } = await seedSpot('B07');

    const checkIn = await request(server)
      .post('/cars/check-in')
      .send({ licensePlate: 'AUTO-1' })
      .expect(201);
    expect(checkIn.body.spotId).toBe(spot.id);

    const exhausted = await request(server)
      .post('/cars/check-in')
      .send({ licensePlate: 'AUTO-2' })
      .expect(409);
    expect(exhausted.body.message).toMatch(/no available parking spots/i);
  });

  it('PATCH /spots/:id closes an active session when forced to available', async () => {
    const server = app.getHttpServer();
    const { spot } = await seedSpot();

    await request(server)
      .post('/cars/check-in')
      .send({ licensePlate: 'PATCH-1', spotId: spot.id })
      .expect(201);

    const patched = await request(server)
      .patch(`/spots/${spot.id}`)
      .send({ status: 'available' })
      .expect(200);
    expect(patched.body.status).toBe('available');

    const reCheck = await request(server)
      .post('/cars/check-in')
      .send({ licensePlate: 'PATCH-2', spotId: spot.id })
      .expect(201);
    expect(reCheck.body.licensePlate).toBe('PATCH-2');
  });

  it('PATCH /spots/:id refuses manual transition to occupied', async () => {
    const server = app.getHttpServer();
    const { spot } = await seedSpot();

    await request(server)
      .patch(`/spots/${spot.id}`)
      .send({ status: 'occupied' })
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
