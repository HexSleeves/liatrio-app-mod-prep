import { describe, expect, it } from 'vitest';
import { ConflictError, NotFoundError, ValidationError } from '../src/domain/errors.js';
import { SeatingService } from '../src/domain/seating.service.js';

describe('SeatingService', () => {
  it('creates and lists desks', () => {
    const service = new SeatingService();

    const desk = service.createDesk({ floor: 1, room: 'A101', type: 'standard' });

    expect(desk.status).toBe('available');
    expect(service.listDesks()).toHaveLength(1);
    expect(service.listAvailableDesks()).toHaveLength(1);
  });

  it('prevents creating an occupied desk directly', () => {
    const service = new SeatingService();

    expect(() =>
      service.createDesk({ floor: 1, room: 'A101', type: 'standard', status: 'occupied' }),
    ).toThrow(ValidationError);
  });

  it('checks an employee into an available desk', () => {
    const service = new SeatingService();
    const desk = service.createDesk({ floor: 2, room: 'B201', type: 'standing' });

    const occupiedDesk = service.checkIn(desk.id, {
      employeeId: 'emp-1',
      employeeName: 'Ada Lovelace',
    });

    expect(occupiedDesk.status).toBe('occupied');
    expect(occupiedDesk.employeeId).toBe('emp-1');
    expect(service.getEmployeeDesk('emp-1').id).toBe(desk.id);
  });

  it('prevents double-booking an employee', () => {
    const service = new SeatingService();
    const firstDesk = service.createDesk({ floor: 1, room: 'A101', type: 'standard' });
    const secondDesk = service.createDesk({ floor: 1, room: 'A102', type: 'standard' });

    service.checkIn(firstDesk.id, { employeeId: 'emp-1', employeeName: 'Ada Lovelace' });

    expect(() =>
      service.checkIn(secondDesk.id, { employeeId: 'emp-1', employeeName: 'Ada Lovelace' }),
    ).toThrow(ConflictError);
  });

  it('checks out an occupied desk and makes it available again', () => {
    const service = new SeatingService();
    const desk = service.createDesk({ floor: 1, room: 'A101', type: 'accessible' });

    service.checkIn(desk.id, { employeeId: 'emp-1', employeeName: 'Ada Lovelace' });
    const availableDesk = service.checkOut(desk.id);

    expect(availableDesk.status).toBe('available');
    expect(availableDesk.employeeId).toBeUndefined();
    expect(() => service.getEmployeeDesk('emp-1')).toThrow(NotFoundError);
  });

  it('prevents deleting an occupied desk', () => {
    const service = new SeatingService();
    const desk = service.createDesk({ floor: 1, room: 'A101', type: 'standard' });

    service.checkIn(desk.id, { employeeId: 'emp-1', employeeName: 'Ada Lovelace' });

    expect(() => service.deleteDesk(desk.id)).toThrow(ConflictError);
  });
});
