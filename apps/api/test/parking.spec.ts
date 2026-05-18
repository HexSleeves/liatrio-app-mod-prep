import {
  bootTestApp,
  seedBay,
  seedFloor,
  seedSpot,
  TestHarness,
  UNKNOWN_UUID
} from './test-utils';

describe('Parking flow (e2e)', () => {
  let harness: TestHarness;

  beforeAll(async () => {
    harness = await bootTestApp();
  });

  beforeEach(async () => {
    await harness.truncate();
  });

  afterAll(async () => {
    await harness.app.close();
  });

  async function seedSingleSpot() {
    const floor = await seedFloor(harness, 1, 'Ground');
    const bay = await seedBay(harness, floor.id, 'A');
    const spot = await seedSpot(harness, bay.id, 'A-01');
    return { floor, bay, spot };
  }

  describe('explicit check-in / check-out (spotId provided)', () => {
    it('runs the full check-in → occupied → check-out → available cycle', async () => {
      const { spot } = await seedSingleSpot();

      const before = await harness
        .http()
        .get('/spots?available=true')
        .expect(200);
      expect(before.body.map((s: { id: string }) => s.id)).toContain(spot.id);

      const checkIn = await harness
        .http()
        .post('/cars/check-in')
        .send({ licensePlate: 'abc-123', spotId: spot.id })
        .expect(201);
      expect(checkIn.body).toEqual(
        expect.objectContaining({
          id: expect.any(String),
          licensePlate: 'ABC-123',
          spotId: spot.id,
          checkedOutAt: null
        })
      );
      expect(checkIn.body.checkedInAt).toBeDefined();

      const occupied = await harness
        .http()
        .get(`/spots/${spot.id}`)
        .expect(200);
      expect(occupied.body.status).toBe('occupied');

      const empty = await harness
        .http()
        .get('/spots?available=true')
        .expect(200);
      expect(empty.body).toHaveLength(0);

      const checkOut = await harness
        .http()
        .post('/cars/check-out')
        .send({ licensePlate: 'abc-123' })
        .expect(200);
      expect(checkOut.body.checkedOutAt).not.toBeNull();
      expect(checkOut.body.spotId).toBe(spot.id);
      expect(checkOut.body.fee).toEqual({
        durationMinutes: expect.any(Number),
        billedHours: 1,
        ratePerHourCents: 250,
        amountCents: 250
      });

      const after = await harness.http().get(`/spots/${spot.id}`).expect(200);
      expect(after.body.status).toBe('available');
    });

    it('normalizes license plates to uppercase', async () => {
      const { spot } = await seedSingleSpot();
      const res = await harness
        .http()
        .post('/cars/check-in')
        .send({ licensePlate: 'mixed-Case-123', spotId: spot.id })
        .expect(201);
      expect(res.body.licensePlate).toBe('MIXED-CASE-123');
    });

    it('rejects check-in on an already-occupied spot with 409', async () => {
      const { spot } = await seedSingleSpot();
      await harness
        .http()
        .post('/cars/check-in')
        .send({ licensePlate: 'first', spotId: spot.id })
        .expect(201);
      await harness
        .http()
        .post('/cars/check-in')
        .send({ licensePlate: 'second', spotId: spot.id })
        .expect(409);
    });

    it('rejects check-in for a plate already checked in elsewhere with 409', async () => {
      const floor = await seedFloor(harness, 1);
      const bay = await seedBay(harness, floor.id);
      const s1 = await seedSpot(harness, bay.id, 'A-01');
      const s2 = await seedSpot(harness, bay.id, 'A-02');
      await harness
        .http()
        .post('/cars/check-in')
        .send({ licensePlate: 'dup', spotId: s1.id })
        .expect(201);
      await harness
        .http()
        .post('/cars/check-in')
        .send({ licensePlate: 'dup', spotId: s2.id })
        .expect(409);
    });

    it('returns 404 for check-in on an unknown spot', async () => {
      await harness
        .http()
        .post('/cars/check-in')
        .send({ licensePlate: 'ghost', spotId: UNKNOWN_UUID })
        .expect(404);
    });

    it('rejects invalid check-in payloads with 400', async () => {
      await harness
        .http()
        .post('/cars/check-in')
        .send({ spotId: UNKNOWN_UUID })
        .expect(400);
      await harness
        .http()
        .post('/cars/check-in')
        .send({ licensePlate: 'abc', spotId: 'not-a-uuid' })
        .expect(400);
      await harness
        .http()
        .post('/cars/check-in')
        .send({ licensePlate: '', spotId: UNKNOWN_UUID })
        .expect(400);
    });
  });

  describe('auto-assign check-in (spotId omitted)', () => {
    it('assigns the next available spot', async () => {
      const { spot } = await seedSingleSpot();
      const res = await harness
        .http()
        .post('/cars/check-in')
        .send({ licensePlate: 'auto-1' })
        .expect(201);
      expect(res.body.spotId).toBe(spot.id);
    });

    it('returns 409 with a clear message when the garage is full', async () => {
      const { spot } = await seedSingleSpot();
      await harness
        .http()
        .post('/cars/check-in')
        .send({ licensePlate: 'first' })
        .expect(201);

      const full = await harness
        .http()
        .post('/cars/check-in')
        .send({ licensePlate: 'second' })
        .expect(409);
      expect(full.body.message).toMatch(/no available parking spots/i);

      const stillOccupied = await harness
        .http()
        .get(`/spots/${spot.id}`)
        .expect(200);
      expect(stillOccupied.body.status).toBe('occupied');
    });

    it('respects ordering: floor.number, bay.label, spot.spotNumber', async () => {
      const f1 = await seedFloor(harness, 1, 'Ground');
      const f2 = await seedFloor(harness, 2, 'Second');
      const f1b = await seedBay(harness, f1.id, 'B');
      const f1a = await seedBay(harness, f1.id, 'A');
      const f2a = await seedBay(harness, f2.id, 'A');
      // Insert in scrambled order; auto-assign should pick floor 1 / bay A / 01 first.
      await seedSpot(harness, f2a.id, '99');
      const expected = await seedSpot(harness, f1a.id, '01');
      await seedSpot(harness, f1b.id, '50');

      const res = await harness
        .http()
        .post('/cars/check-in')
        .send({ licensePlate: 'order-1' })
        .expect(201);
      expect(res.body.spotId).toBe(expected.id);
    });
  });

  describe('check-out', () => {
    it('returns 409 when the plate has no active session', async () => {
      await harness
        .http()
        .post('/cars/check-out')
        .send({ licensePlate: 'never-checked-in' })
        .expect(409);
    });

    it('returns 409 on double check-out (same plate twice in a row)', async () => {
      const { spot } = await seedSingleSpot();
      await harness
        .http()
        .post('/cars/check-in')
        .send({ licensePlate: 'twice', spotId: spot.id })
        .expect(201);
      await harness
        .http()
        .post('/cars/check-out')
        .send({ licensePlate: 'twice' })
        .expect(200);
      await harness
        .http()
        .post('/cars/check-out')
        .send({ licensePlate: 'twice' })
        .expect(409);
    });

    it('allows a plate to check in again after a clean check-out', async () => {
      const { spot } = await seedSingleSpot();
      await harness
        .http()
        .post('/cars/check-in')
        .send({ licensePlate: 'cycle', spotId: spot.id })
        .expect(201);
      await harness
        .http()
        .post('/cars/check-out')
        .send({ licensePlate: 'cycle' })
        .expect(200);
      await harness
        .http()
        .post('/cars/check-in')
        .send({ licensePlate: 'cycle', spotId: spot.id })
        .expect(201);
    });

    it('rejects invalid check-out payloads with 400', async () => {
      await harness.http().post('/cars/check-out').send({}).expect(400);
      await harness
        .http()
        .post('/cars/check-out')
        .send({ licensePlate: '' })
        .expect(400);
    });
  });

  describe('license-plate lookup', () => {
    it('returns the active session with nested spot/bay/floor location', async () => {
      const { floor, bay, spot } = await seedSingleSpot();
      const checkIn = await harness
        .http()
        .post('/cars/check-in')
        .send({ licensePlate: 'lookup-1', spotId: spot.id })
        .expect(201);

      const res = await harness.http().get('/cars/lookup-1').expect(200);

      expect(res.body).toMatchObject({
        id: checkIn.body.id,
        licensePlate: 'LOOKUP-1',
        spot: {
          id: spot.id,
          spotNumber: spot.spotNumber,
          status: 'occupied',
          bay: {
            id: bay.id,
            label: bay.label,
            floor: {
              id: floor.id,
              number: floor.number,
              label: floor.label
            }
          }
        }
      });
      expect(res.body.checkedInAt).toEqual(checkIn.body.checkedInAt);
    });

    it('matches plates case-insensitively', async () => {
      const { spot } = await seedSingleSpot();
      await harness
        .http()
        .post('/cars/check-in')
        .send({ licensePlate: 'abc123', spotId: spot.id })
        .expect(201);

      const res = await harness.http().get('/cars/AbC123').expect(200);
      expect(res.body.licensePlate).toBe('ABC123');
    });

    it('returns 404 when the plate has never been seen', async () => {
      await seedSingleSpot();
      await harness.http().get('/cars/UNKNOWN123').expect(404);
    });

    it('returns 404 once the plate has checked out (active-only)', async () => {
      const { spot } = await seedSingleSpot();
      await harness
        .http()
        .post('/cars/check-in')
        .send({ licensePlate: 'closed', spotId: spot.id })
        .expect(201);
      await harness
        .http()
        .post('/cars/check-out')
        .send({ licensePlate: 'closed' })
        .expect(200);

      await harness.http().get('/cars/closed').expect(404);
    });

    it('rejects oversized plates with 400', async () => {
      await harness
        .http()
        .get(`/cars/${'A'.repeat(17)}`)
        .expect(400);
    });
  });
});
