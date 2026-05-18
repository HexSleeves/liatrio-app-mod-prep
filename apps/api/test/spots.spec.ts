import {
  bootTestApp,
  seedBay,
  seedFloor,
  seedSpot,
  TestHarness,
  UNKNOWN_UUID
} from './test-utils';

describe('Spots (e2e)', () => {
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

  it('creates a spot and returns nested floor+bay context', async () => {
    const floor = await seedFloor(harness, 1, 'Ground');
    const bay = await seedBay(harness, floor.id, 'A');
    const spot = await seedSpot(harness, bay.id, 'A-01');

    expect(spot).toEqual(
      expect.objectContaining({
        id: expect.any(String),
        spotNumber: 'A-01',
        status: 'available'
      })
    );
    expect(spot.bay).toEqual({ id: bay.id, label: 'A' });
    expect(spot.floor).toEqual({ id: floor.id, number: 1, label: 'Ground' });
  });

  it('rejects duplicate spotNumber within the same bay with 409', async () => {
    const floor = await seedFloor(harness, 1);
    const bay = await seedBay(harness, floor.id, 'A');
    await seedSpot(harness, bay.id, 'A-01');
    await harness
      .http()
      .post('/spots')
      .send({ bayId: bay.id, spotNumber: 'A-01' })
      .expect(409);
  });

  it('allows the same spotNumber in different bays', async () => {
    const floor = await seedFloor(harness, 1);
    const a = await seedBay(harness, floor.id, 'A');
    const b = await seedBay(harness, floor.id, 'B');
    await seedSpot(harness, a.id, '01');
    await seedSpot(harness, b.id, '01');
  });

  it('returns 404 when creating a spot on an unknown bay', async () => {
    await harness
      .http()
      .post('/spots')
      .send({ bayId: UNKNOWN_UUID, spotNumber: 'X' })
      .expect(404);
  });

  it('rejects invalid create payloads with 400', async () => {
    await harness
      .http()
      .post('/spots')
      .send({ bayId: 'not-a-uuid', spotNumber: 'A-01' })
      .expect(400);
    await harness
      .http()
      .post('/spots')
      .send({ bayId: UNKNOWN_UUID })
      .expect(400);
  });

  it('lists all spots and filters by ?available=true', async () => {
    const floor = await seedFloor(harness, 1);
    const bay = await seedBay(harness, floor.id);
    const s1 = await seedSpot(harness, bay.id, 'A-01');
    const s2 = await seedSpot(harness, bay.id, 'A-02');

    const all = await harness.http().get('/spots').expect(200);
    expect(all.body).toHaveLength(2);

    await harness
      .http()
      .post('/cars/check-in')
      .send({ licensePlate: 'occupy-1', spotId: s1.id })
      .expect(201);

    const available = await harness
      .http()
      .get('/spots?available=true')
      .expect(200);
    expect(available.body).toHaveLength(1);
    expect(available.body[0].id).toBe(s2.id);
  });

  it('returns 400 when ?available is not a boolean string', async () => {
    await harness.http().get('/spots?available=maybe').expect(400);
  });

  it('returns a single spot by id with full shape', async () => {
    const floor = await seedFloor(harness, 1);
    const bay = await seedBay(harness, floor.id);
    const spot = await seedSpot(harness, bay.id);

    const got = await harness.http().get(`/spots/${spot.id}`).expect(200);
    expect(got.body.id).toBe(spot.id);
    expect(got.body.floor.id).toBe(floor.id);
    expect(got.body.bay.id).toBe(bay.id);
  });

  it('returns 404 for an unknown spot id', async () => {
    await harness.http().get(`/spots/${UNKNOWN_UUID}`).expect(404);
  });

  it('returns 400 for a non-uuid spot id', async () => {
    await harness.http().get('/spots/not-a-uuid').expect(400);
  });

  describe('PATCH /spots/:id (admin status override)', () => {
    it('marks an available spot occupied without an active session', async () => {
      const floor = await seedFloor(harness, 1);
      const bay = await seedBay(harness, floor.id);
      const spot = await seedSpot(harness, bay.id);
      const patched = await harness
        .http()
        .patch(`/spots/${spot.id}`)
        .send({ status: 'occupied' })
        .expect(200);
      expect(patched.body.status).toBe('occupied');
    });

    it('marks an available spot available (no-op) successfully', async () => {
      const floor = await seedFloor(harness, 1);
      const bay = await seedBay(harness, floor.id);
      const spot = await seedSpot(harness, bay.id);
      const patched = await harness
        .http()
        .patch(`/spots/${spot.id}`)
        .send({ status: 'available' })
        .expect(200);
      expect(patched.body.status).toBe('available');
    });

    it('closes an active session when forced to available', async () => {
      const floor = await seedFloor(harness, 1);
      const bay = await seedBay(harness, floor.id);
      const spot = await seedSpot(harness, bay.id);
      await harness
        .http()
        .post('/cars/check-in')
        .send({ licensePlate: 'patch-1', spotId: spot.id })
        .expect(201);

      const patched = await harness
        .http()
        .patch(`/spots/${spot.id}`)
        .send({ status: 'available' })
        .expect(200);
      expect(patched.body.status).toBe('available');

      const recheckin = await harness
        .http()
        .post('/cars/check-in')
        .send({ licensePlate: 'patch-1', spotId: spot.id })
        .expect(201);
      expect(recheckin.body.licensePlate).toBe('PATCH-1');
    });

    it('returns 404 for unknown spot', async () => {
      await harness
        .http()
        .patch(`/spots/${UNKNOWN_UUID}`)
        .send({ status: 'available' })
        .expect(404);
    });

    it('returns 400 for invalid status value', async () => {
      const floor = await seedFloor(harness, 1);
      const bay = await seedBay(harness, floor.id);
      const spot = await seedSpot(harness, bay.id);
      await harness
        .http()
        .patch(`/spots/${spot.id}`)
        .send({ status: 'bogus' })
        .expect(400);
    });

    it('returns 400 for non-uuid id', async () => {
      await harness
        .http()
        .patch('/spots/not-a-uuid')
        .send({ status: 'available' })
        .expect(400);
    });
  });
});
