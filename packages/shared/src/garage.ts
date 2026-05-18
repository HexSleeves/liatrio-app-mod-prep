import { z } from 'zod';

export const SpotStatusSchema = z.enum(['available', 'occupied']);
export type SpotStatus = z.infer<typeof SpotStatusSchema>;

export const CreateFloorSchema = z.object({
  number: z.number().int().nonnegative(),
  label: z.string().trim().min(1).max(64).optional()
});
export type CreateFloorInput = z.infer<typeof CreateFloorSchema>;

export const CreateBaySchema = z.object({
  floorId: z.string().uuid(),
  label: z.string().trim().min(1).max(64)
});
export type CreateBayInput = z.infer<typeof CreateBaySchema>;

export const CreateSpotSchema = z.object({
  bayId: z.string().uuid(),
  spotNumber: z.string().trim().min(1).max(32)
});
export type CreateSpotInput = z.infer<typeof CreateSpotSchema>;

export const UpdateSpotStatusSchema = z.object({
  status: SpotStatusSchema
});
export type UpdateSpotStatusInput = z.infer<typeof UpdateSpotStatusSchema>;

const LicensePlateSchema = z
  .string()
  .trim()
  .min(1)
  .max(16)
  .transform((value) => value.toUpperCase());

export const CheckInSchema = z.object({
  licensePlate: LicensePlateSchema,
  spotId: z.string().uuid().optional()
});
export type CheckInInput = z.infer<typeof CheckInSchema>;

export const CheckOutSchema = z.object({
  licensePlate: LicensePlateSchema
});
export type CheckOutInput = z.infer<typeof CheckOutSchema>;

export const ListSpotsQuerySchema = z.object({
  available: z
    .union([z.literal('true'), z.literal('false')])
    .optional()
    .transform((value) => (value === undefined ? undefined : value === 'true'))
});
export type ListSpotsQuery = z.infer<typeof ListSpotsQuerySchema>;

export const ListBaysQuerySchema = z.object({
  floorId: z.string().uuid().optional()
});
export type ListBaysQuery = z.infer<typeof ListBaysQuerySchema>;

export type FloorResponse = {
  id: string;
  number: number;
  label: string | null;
  createdAt: string;
};

export type BayResponse = {
  id: string;
  floorId: string;
  label: string;
  createdAt: string;
};

export type SpotResponse = {
  id: string;
  spotNumber: string;
  status: SpotStatus;
  createdAt: string;
  bay: {
    id: string;
    label: string;
  };
  floor: {
    id: string;
    number: number;
    label: string | null;
  };
};

export type ParkingSessionResponse = {
  id: string;
  licensePlate: string;
  spotId: string;
  checkedInAt: string;
  checkedOutAt: string | null;
};
