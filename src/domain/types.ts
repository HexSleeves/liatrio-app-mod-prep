export type DeskType = 'standard' | 'standing' | 'accessible';
export type DeskStatus = 'available' | 'occupied' | 'out-of-service';

export interface Desk {
  id: string;
  floor: number;
  room: string;
  type: DeskType;
  status: DeskStatus;
  employeeId?: string;
  checkedInAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Employee {
  id: string;
  name: string;
  email?: string;
  createdAt: string;
}

export interface CreateDeskInput {
  floor: number;
  room: string;
  type: DeskType;
  status?: DeskStatus;
}

export interface UpdateDeskInput {
  floor?: number;
  room?: string;
  type?: DeskType;
  status?: DeskStatus;
}

export interface CheckInInput {
  employeeId: string;
  employeeName: string;
  employeeEmail?: string;
}

export interface DeskFilters {
  floor?: number;
  room?: string;
  type?: DeskType;
  status?: DeskStatus;
}
