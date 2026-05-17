import { nanoid } from 'nanoid';
import { ConflictError, NotFoundError, ValidationError } from './errors.js';
import type {
  CheckInInput,
  CreateDeskInput,
  Desk,
  DeskFilters,
  Employee,
  UpdateDeskInput,
} from './types.js';

export class SeatingService {
  private readonly desksById = new Map<string, Desk>();
  private readonly employeesById = new Map<string, Employee>();
  private readonly deskIdByEmployeeId = new Map<string, string>();

  createDesk(input: CreateDeskInput): Desk {
    const now = new Date().toISOString();
    const desk: Desk = {
      id: nanoid(10),
      floor: input.floor,
      room: input.room,
      type: input.type,
      status: input.status ?? 'available',
      createdAt: now,
      updatedAt: now,
    };

    if (desk.status === 'occupied') {
      throw new ValidationError('New desks cannot start as occupied without a check-in.');
    }

    this.desksById.set(desk.id, desk);
    return desk;
  }

  listDesks(filters: DeskFilters = {}): Desk[] {
    return [...this.desksById.values()].filter((desk) => {
      return (
        (filters.floor === undefined || desk.floor === filters.floor) &&
        (filters.room === undefined || desk.room === filters.room) &&
        (filters.type === undefined || desk.type === filters.type) &&
        (filters.status === undefined || desk.status === filters.status)
      );
    });
  }

  listAvailableDesks(filters: Omit<DeskFilters, 'status'> = {}): Desk[] {
    return this.listDesks({ ...filters, status: 'available' });
  }

  getDesk(id: string): Desk {
    const desk = this.desksById.get(id);
    if (!desk) {
      throw new NotFoundError(`Desk ${id} was not found.`);
    }

    return desk;
  }

  updateDesk(id: string, input: UpdateDeskInput): Desk {
    const existing = this.getDesk(id);

    if (existing.status === 'occupied' && input.status && input.status !== 'occupied') {
      throw new ConflictError('Occupied desks must be checked out before changing status.');
    }

    if (input.status === 'occupied' && existing.status !== 'occupied') {
      throw new ValidationError('Use check-in to occupy a desk.');
    }

    const updated: Desk = {
      ...existing,
      floor: input.floor ?? existing.floor,
      room: input.room ?? existing.room,
      type: input.type ?? existing.type,
      status: input.status ?? existing.status,
      updatedAt: new Date().toISOString(),
    };

    this.desksById.set(id, updated);
    return updated;
  }

  deleteDesk(id: string): void {
    const existing = this.getDesk(id);

    if (existing.status === 'occupied') {
      throw new ConflictError('Cannot delete an occupied desk. Check it out first.');
    }

    this.desksById.delete(id);
  }

  checkIn(deskId: string, input: CheckInInput): Desk {
    const desk = this.getDesk(deskId);

    if (desk.status !== 'available') {
      throw new ConflictError(`Desk ${deskId} is not available.`);
    }

    const currentDeskId = this.deskIdByEmployeeId.get(input.employeeId);
    if (currentDeskId) {
      throw new ConflictError(`Employee ${input.employeeId} is already checked into desk ${currentDeskId}.`);
    }

    const now = new Date().toISOString();
    const employee: Employee = {
      id: input.employeeId,
      name: input.employeeName,
      createdAt: this.employeesById.get(input.employeeId)?.createdAt ?? now,
      ...(input.employeeEmail ? { email: input.employeeEmail } : {}),
    };

    this.employeesById.set(employee.id, employee);
    this.deskIdByEmployeeId.set(employee.id, desk.id);

    const updated: Desk = {
      ...desk,
      status: 'occupied',
      employeeId: employee.id,
      checkedInAt: now,
      updatedAt: now,
    };

    this.desksById.set(desk.id, updated);
    return updated;
  }

  checkOut(deskId: string): Desk {
    const desk = this.getDesk(deskId);

    if (desk.status !== 'occupied' || !desk.employeeId) {
      throw new ConflictError(`Desk ${deskId} is not currently occupied.`);
    }

    this.deskIdByEmployeeId.delete(desk.employeeId);

    const { employeeId: _employeeId, checkedInAt: _checkedInAt, ...deskWithoutOccupancy } = desk;
    const updated: Desk = {
      ...deskWithoutOccupancy,
      status: 'available',
      updatedAt: new Date().toISOString(),
    };

    this.desksById.set(desk.id, updated);
    return updated;
  }

  getEmployeeDesk(employeeId: string): Desk {
    const deskId = this.deskIdByEmployeeId.get(employeeId);
    if (!deskId) {
      throw new NotFoundError(`Employee ${employeeId} is not checked into a desk.`);
    }

    return this.getDesk(deskId);
  }

  searchEmployeesByName(query: string): Employee[] {
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) {
      throw new ValidationError('Employee search query is required.');
    }

    return [...this.employeesById.values()].filter((employee) =>
      employee.name.toLowerCase().includes(normalizedQuery),
    );
  }
}
