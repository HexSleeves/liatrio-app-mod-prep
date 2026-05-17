import { z } from 'zod';

export const deskTypeSchema = z.enum(['standard', 'standing', 'accessible']);
export const deskStatusSchema = z.enum(['available', 'occupied', 'out-of-service']);

export const createDeskSchema = z.object({
  floor: z.coerce.number().int().positive(),
  room: z.string().trim().min(1),
  type: deskTypeSchema,
  status: deskStatusSchema.optional(),
});

export const updateDeskSchema = z
  .object({
    floor: z.coerce.number().int().positive().optional(),
    room: z.string().trim().min(1).optional(),
    type: deskTypeSchema.optional(),
    status: deskStatusSchema.optional(),
  })
  .refine((value) => Object.keys(value).length > 0, {
    message: 'At least one field is required.',
  });

export const checkInSchema = z.object({
  employeeId: z.string().trim().min(1),
  employeeName: z.string().trim().min(1),
  employeeEmail: z.string().email().optional(),
});

export const listDeskQuerySchema = z.object({
  floor: z.coerce.number().int().positive().optional(),
  room: z.string().trim().min(1).optional(),
  type: deskTypeSchema.optional(),
  status: deskStatusSchema.optional(),
});

export const availableDeskQuerySchema = listDeskQuerySchema.omit({ status: true });

export const employeeSearchQuerySchema = z.object({
  q: z.string().trim().min(1),
});
