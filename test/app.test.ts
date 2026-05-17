import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/http/app.js';

describe('HTTP API', () => {
  it('supports create, check-in, employee lookup, and check-out flow', async () => {
    const app = createApp();

    const createResponse = await request(app)
      .post('/desks')
      .send({ floor: 1, room: 'A101', type: 'standard' })
      .expect(201);

    const deskId = createResponse.body.id as string;

    await request(app)
      .post(`/desks/${deskId}/check-in`)
      .send({ employeeId: 'emp-1', employeeName: 'Ada Lovelace' })
      .expect(200)
      .expect((response) => {
        expect(response.body.status).toBe('occupied');
        expect(response.body.employeeId).toBe('emp-1');
      });

    await request(app)
      .get('/employees/emp-1/desk')
      .expect(200)
      .expect((response) => {
        expect(response.body.id).toBe(deskId);
      });

    await request(app)
      .post(`/desks/${deskId}/check-out`)
      .expect(200)
      .expect((response) => {
        expect(response.body.status).toBe('available');
      });
  });

  it('returns validation errors for bad input', async () => {
    const app = createApp();

    await request(app)
      .post('/desks')
      .send({ floor: 0, room: '', type: 'couch' })
      .expect(400)
      .expect((response) => {
        expect(response.body.code).toBe('VALIDATION_ERROR');
      });
  });

  it('returns conflict errors for unavailable desks', async () => {
    const app = createApp();
    const createResponse = await request(app)
      .post('/desks')
      .send({ floor: 1, room: 'A101', type: 'standard' })
      .expect(201);

    const deskId = createResponse.body.id as string;

    await request(app)
      .post(`/desks/${deskId}/check-in`)
      .send({ employeeId: 'emp-1', employeeName: 'Ada Lovelace' })
      .expect(200);

    await request(app)
      .post(`/desks/${deskId}/check-in`)
      .send({ employeeId: 'emp-2', employeeName: 'Grace Hopper' })
      .expect(409)
      .expect((response) => {
        expect(response.body.code).toBe('CONFLICT');
      });
  });
});
