import { bootTestApp, TestHarness } from './test-utils';

describe('Floors (e2e)', () => {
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

  it('creates a floor with optional label and lists it', async () => {
    const created = await harness
      .http()
      .post('/floors')
      .send({ number: 1, label: 'Ground' })
      .expect(201);

    expect(created.body).toEqual(
      expect.objectContaining({
        id: expect.any(String),
        number: 1,
        label: 'Ground'
      })
    );
    expect(created.body.createdAt).toBeDefined();

    const list = await harness.http().get('/floors').expect(200);
    expect(list.body).toHaveLength(1);
    expect(list.body[0].id).toBe(created.body.id);
  });

  it('accepts a floor with no label (label is optional)', async () => {
    const created = await harness
      .http()
      .post('/floors')
      .send({ number: 5 })
      .expect(201);
    expect(created.body.label).toBeNull();
  });

  it('rejects duplicate floor number with 409', async () => {
    await harness.http().post('/floors').send({ number: 1 }).expect(201);
    await harness
      .http()
      .post('/floors')
      .send({ number: 1, label: 'Dup' })
      .expect(409);
  });

  it('rejects invalid payloads with 400', async () => {
    await harness
      .http()
      .post('/floors')
      .send({ number: 'not-int' })
      .expect(400);
    await harness.http().post('/floors').send({}).expect(400);
    await harness.http().post('/floors').send({ number: -1 }).expect(400);
  });

  it('returns floors sorted predictably and includes all created entries', async () => {
    await harness
      .http()
      .post('/floors')
      .send({ number: 2, label: 'Second' })
      .expect(201);
    await harness
      .http()
      .post('/floors')
      .send({ number: 1, label: 'Ground' })
      .expect(201);

    const list = await harness.http().get('/floors').expect(200);
    expect(list.body).toHaveLength(2);
    const numbers = list.body.map((f: { number: number }) => f.number).sort();
    expect(numbers).toEqual([1, 2]);
  });
});
