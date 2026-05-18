import type { TestHarness } from './test-utils';

describe('Pricing env override (HOURLY_RATE_CENTS)', () => {
  let harness: TestHarness;
  let seedSpot: typeof import('./test-utils').seedSpot;
  let seedBay: typeof import('./test-utils').seedBay;
  let seedFloor: typeof import('./test-utils').seedFloor;

  const ORIGINAL_RATE = process.env.HOURLY_RATE_CENTS;

  beforeAll(async () => {
    process.env.HOURLY_RATE_CENTS = '500';
    await jest.isolateModulesAsync(async () => {
      const utils = await import('./test-utils.js');
      seedFloor = utils.seedFloor;
      seedBay = utils.seedBay;
      seedSpot = utils.seedSpot;
      harness = await utils.bootTestApp();
    });
  });

  beforeEach(async () => {
    await harness.truncate();
  });

  afterAll(async () => {
    await harness.app.close();
    if (ORIGINAL_RATE === undefined) {
      delete process.env.HOURLY_RATE_CENTS;
    } else {
      process.env.HOURLY_RATE_CENTS = ORIGINAL_RATE;
    }
  });

  it('uses overridden rate on the check-out fee payload', async () => {
    const floor = await seedFloor(harness, 1, 'Ground');
    const bay = await seedBay(harness, floor.id, 'A');
    const spot = await seedSpot(harness, bay.id, 'A-01');

    await harness
      .http()
      .post('/cars/check-in')
      .send({ licensePlate: 'rate-override', spotId: spot.id })
      .expect(201);

    const res = await harness
      .http()
      .post('/cars/check-out')
      .send({ licensePlate: 'rate-override' })
      .expect(200);

    expect(res.body.fee).toEqual({
      durationMinutes: expect.any(Number),
      billedHours: 1,
      ratePerHourCents: 500,
      amountCents: 500
    });
  });
});
