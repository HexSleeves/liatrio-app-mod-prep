export type DeskType = 'standard' | 'standing' | 'accessible';
export type DeskStatus = 'available' | 'occupied' | 'out-of-service';

export interface Desk {
  id: string;
  floor: number;
  room: string;
  type: DeskType;
  status: DeskStatus;
  employeeId?: string | undefined;
  checkedInAt?: string | undefined;
  createdAt: string;
  updatedAt: string;
}

export interface Employee {
  id: string;
  name: string;
  email?: string | undefined;
  createdAt: string;
}

export interface CreateDeskInput {
  floor: number;
  room: string;
  type: DeskType;
  status?: DeskStatus | undefined;
}

export interface UpdateDeskInput {
  floor?: number | undefined;
  room?: string | undefined;
  type?: DeskType | undefined;
  status?: DeskStatus | undefined;
}

export interface CheckInInput {
  employeeId: string;
  employeeName: string;
  employeeEmail?: string | undefined;
}

export interface DeskFilters {
  floor?: number | undefined;
  room?: string | undefined;
  type?: DeskType | undefined;
  status?: DeskStatus | undefined;
}
