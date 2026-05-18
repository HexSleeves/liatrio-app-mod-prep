import {
  bootTestApp,
  seedFloor,
  TestHarness,
  UNKNOWN_UUID
} from './test-utils';

describe('Bays (e2e)', () => {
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

  it('creates a bay under a floor', async () => {
    const floor = await seedFloor(harness, 1);
    const created = await harness
      .http()
      .post('/bays')
      .send({ floorId: floor.id, label: 'A' })
      .expect(201);
    expect(created.body).toEqual(
      expect.objectContaining({
        id: expect.any(String),
        floorId: floor.id,
        label: 'A'
      })
    );
  });

  it('rejects duplicate (floor, label) with 409', async () => {
    const floor = await seedFloor(harness, 1);
    await harness
      .http()
      .post('/bays')
      .send({ floorId: floor.id, label: 'A' })
      .expect(201);
    await harness
      .http()
      .post('/bays')
      .send({ floorId: floor.id, label: 'A' })
      .expect(409);
  });

  it('allows the same label on different floors', async () => {
    const f1 = await seedFloor(harness, 1, 'Ground');
    const f2 = await seedFloor(harness, 2, 'Second');
    await harness
      .http()
      .post('/bays')
      .send({ floorId: f1.id, label: 'A' })
      .expect(201);
    await harness
      .http()
      .post('/bays')
      .send({ floorId: f2.id, label: 'A' })
      .expect(201);
  });

  it('returns 404 when creating a bay on an unknown floor', async () => {
    await harness
      .http()
      .post('/bays')
      .send({ floorId: UNKNOWN_UUID, label: 'Z' })
      .expect(404);
  });

  it('rejects invalid payloads with 400', async () => {
    await harness
      .http()
      .post('/bays')
      .send({ floorId: 'not-a-uuid', label: 'A' })
      .expect(400);
    await harness.http().post('/bays').send({ label: 'A' }).expect(400);
    await harness
      .http()
      .post('/bays')
      .send({ floorId: UNKNOWN_UUID })
      .expect(400);
  });

  it('lists bays and filters by floorId', async () => {
    const f1 = await seedFloor(harness, 1, 'Ground');
    const f2 = await seedFloor(harness, 2, 'Second');
    await harness
      .http()
      .post('/bays')
      .send({ floorId: f1.id, label: 'A' })
      .expect(201);
    await harness
      .http()
      .post('/bays')
      .send({ floorId: f1.id, label: 'B' })
      .expect(201);
    await harness
      .http()
      .post('/bays')
      .send({ floorId: f2.id, label: 'A' })
      .expect(201);

    const all = await harness.http().get('/bays').expect(200);
    expect(all.body).toHaveLength(3);

    const filtered = await harness
      .http()
      .get(`/bays?floorId=${f1.id}`)
      .expect(200);
    expect(filtered.body).toHaveLength(2);
    expect(
      filtered.body.every((b: { floorId: string }) => b.floorId === f1.id)
    ).toBe(true);
  });

  it('rejects a malformed floorId query string with 400', async () => {
    await harness.http().get('/bays?floorId=not-a-uuid').expect(400);
  });
});
