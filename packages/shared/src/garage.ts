import { z } from 'zod';

// const UUID_EXAMPLE = '7c1c0d2e-7c3a-4d50-9c10-7b6c4a4f9d44';
const BAY_ID_EXAMPLE = '2a9e36b5-1d6a-4a8e-9f1f-7d2e6f5cabcd';
const FLOOR_ID_EXAMPLE = '1f3e9d10-2b18-44a7-b6e7-2cbd1e7f0abc';
const SPOT_ID_EXAMPLE = '8c1f0e3b-9d24-4ae5-8e7c-4d4f1c3a9d12';
const SESSION_ID_EXAMPLE = '4d7d3b22-1c84-4eaa-9c20-3a2f8e0b4567';

export const SpotStatusSchema = z
  .enum(['available', 'occupied'])
  .describe('Whether the parking spot is currently available or occupied.')
  .meta({ id: 'SpotStatus', example: 'available' });
export type SpotStatus = z.infer<typeof SpotStatusSchema>;

export const CreateFloorSchema = z
  .object({
    number: z
      .number()
      .int()
      .nonnegative()
      .describe(
        'Zero-based floor number. Lower numbers correspond to lower physical floors and are assigned earlier when auto-picking a spot.'
      )
      .meta({ example: 1 }),
    label: z
      .string()
      .trim()
      .min(1)
      .max(64)
      .optional()
      .describe(
        'Optional human-friendly label shown in the UI (e.g. "Ground", "P1"). Falls back to "Floor <number>" when omitted.'
      )
      .meta({ example: 'Ground Level' })
  })
  .describe('Payload for creating a new floor in the garage.');
export type CreateFloorInput = z.infer<typeof CreateFloorSchema>;

export const CreateBaySchema = z
  .object({
    floorId: z
      .string()
      .uuid()
      .describe('Identifier of the floor the bay belongs to.')
      .meta({ example: FLOOR_ID_EXAMPLE }),
    label: z
      .string()
      .trim()
      .min(1)
      .max(64)
      .describe(
        'Short label that uniquely identifies the bay on the floor (e.g. "A", "B-12").'
      )
      .meta({ example: 'A' })
  })
  .describe('Payload for creating a new bay on an existing floor.');
export type CreateBayInput = z.infer<typeof CreateBaySchema>;

export const CreateSpotSchema = z
  .object({
    bayId: z
      .string()
      .uuid()
      .describe('Identifier of the bay that owns the spot.')
      .meta({ example: BAY_ID_EXAMPLE }),
    spotNumber: z
      .string()
      .trim()
      .min(1)
      .max(32)
      .describe(
        'Spot identifier unique within the bay (e.g. "101", "A-12"). Sorted lexicographically when auto-assigning.'
      )
      .meta({ example: '101' })
  })
  .describe('Payload for creating a new parking spot inside a bay.');
export type CreateSpotInput = z.infer<typeof CreateSpotSchema>;

export const UpdateSpotStatusSchema = z
  .object({
    status: SpotStatusSchema.describe(
      'New status for the spot. Use "available" to free a spot or "occupied" to manually mark it in use.'
    )
  })
  .describe(
    'Manually override the availability of a spot. Normal check-in/check-out flips this automatically.'
  );
export type UpdateSpotStatusInput = z.infer<typeof UpdateSpotStatusSchema>;

export const LicensePlateSchema = z
  .string()
  .trim()
  .min(1)
  .max(16)
  .transform((value) => value.toUpperCase())
  .describe(
    'Vehicle license plate. Stored uppercased; surrounding whitespace is trimmed. 1–16 characters.'
  )
  .meta({ example: 'ABC-1234' });

export const LicensePlatePathSchema = z
  .object({
    licensePlate: LicensePlateSchema
  })
  .describe('Path parameters for license-plate lookup endpoints.');
export type LicensePlatePathInput = z.infer<typeof LicensePlatePathSchema>;

export const CheckInSchema = z
  .object({
    licensePlate: LicensePlateSchema,
    spotId: z
      .string()
      .uuid()
      .optional()
      .describe(
        'Optional preferred spot id. When omitted, the lowest-numbered available spot is auto-assigned.'
      )
      .meta({ example: SPOT_ID_EXAMPLE })
  })
  .describe(
    'Check a vehicle into the garage. Either pick a spot explicitly or let the API auto-assign the next available one.'
  );
export type CheckInInput = z.infer<typeof CheckInSchema>;

export const CheckOutSchema = z
  .object({
    licensePlate: LicensePlateSchema
  })
  .describe(
    'Check a vehicle out of the garage by license plate. Returns the closed session along with the calculated fee.'
  );
export type CheckOutInput = z.infer<typeof CheckOutSchema>;

export const ListSpotsQuerySchema = z
  .object({
    available: z
      .union([z.literal('true'), z.literal('false')])
      .optional()
      .describe(
        'Filter results by availability. "true" returns only free spots, "false" returns only occupied spots, omit for all.'
      )
      .meta({ example: 'true' })
      .transform((value) =>
        value === undefined ? undefined : value === 'true'
      )
  })
  .describe('Query parameters for GET /spots.');
export type ListSpotsQuery = z.infer<typeof ListSpotsQuerySchema>;

export const ListBaysQuerySchema = z
  .object({
    floorId: z
      .string()
      .uuid()
      .optional()
      .describe('Restrict results to bays on this floor.')
      .meta({ example: FLOOR_ID_EXAMPLE })
  })
  .describe('Query parameters for GET /bays.');
export type ListBaysQuery = z.infer<typeof ListBaysQuerySchema>;

// ---------------------------------------------------------------------------
// Response schemas
// ---------------------------------------------------------------------------

const IsoDateTime = z
  .string()
  .datetime({ offset: true })
  .describe('ISO-8601 timestamp in UTC.');

export const FloorResponseSchema = z
  .object({
    id: z.string().uuid().meta({ example: FLOOR_ID_EXAMPLE }),
    number: z.number().int().nonnegative().meta({ example: 1 }),
    label: z
      .string()
      .nullable()
      .describe('Floor label, or null when none was provided.')
      .meta({ example: 'Ground Level' }),
    createdAt: IsoDateTime.meta({ example: '2026-05-18T18:30:00.000Z' })
  })
  .describe('A floor in the parking garage.');
export type FloorResponse = z.infer<typeof FloorResponseSchema>;

export const BayResponseSchema = z
  .object({
    id: z.string().uuid().meta({ example: BAY_ID_EXAMPLE }),
    floorId: z.string().uuid().meta({ example: FLOOR_ID_EXAMPLE }),
    label: z.string().meta({ example: 'A' }),
    createdAt: IsoDateTime.meta({ example: '2026-05-18T18:30:05.000Z' })
  })
  .describe('A bay (a group of spots) on a floor.');
export type BayResponse = z.infer<typeof BayResponseSchema>;

export const SpotResponseSchema = z
  .object({
    id: z.string().uuid().meta({ example: SPOT_ID_EXAMPLE }),
    spotNumber: z.string().meta({ example: '101' }),
    status: SpotStatusSchema,
    createdAt: IsoDateTime.meta({ example: '2026-05-18T18:30:10.000Z' }),
    bay: z
      .object({
        id: z.string().uuid().meta({ example: BAY_ID_EXAMPLE }),
        label: z.string().meta({ example: 'A' })
      })
      .describe('Bay the spot belongs to.'),
    floor: z
      .object({
        id: z.string().uuid().meta({ example: FLOOR_ID_EXAMPLE }),
        number: z.number().int().nonnegative().meta({ example: 1 }),
        label: z.string().nullable().meta({ example: 'Ground Level' })
      })
      .describe('Floor the bay/spot sits on.')
  })
  .describe('A parking spot with its parent bay and floor inlined.');
export type SpotResponse = z.infer<typeof SpotResponseSchema>;

export const ParkingSessionResponseSchema = z
  .object({
    id: z.string().uuid().meta({ example: SESSION_ID_EXAMPLE }),
    licensePlate: z
      .string()
      .meta({ example: 'ABC-1234' })
      .describe('Plate the session was opened for (already uppercased).'),
    spotId: z.string().uuid().meta({ example: SPOT_ID_EXAMPLE }),
    checkedInAt: IsoDateTime.meta({ example: '2026-05-18T18:30:00.000Z' }),
    checkedOutAt: IsoDateTime.nullable()
      .describe('Set when the vehicle has checked out; null while active.')
      .meta({ example: null })
  })
  .describe('A parking session, active or closed.');
export type ParkingSessionResponse = z.infer<
  typeof ParkingSessionResponseSchema
>;

export const CarLocationResponseSchema = z
  .object({
    id: z.string().uuid().meta({ example: SESSION_ID_EXAMPLE }),
    licensePlate: z
      .string()
      .meta({ example: 'ABC-1234' })
      .describe('Plate the active session was opened for (uppercased).'),
    checkedInAt: IsoDateTime.meta({ example: '2026-05-18T18:30:00.000Z' }),
    spot: z
      .object({
        id: z.string().uuid().meta({ example: SPOT_ID_EXAMPLE }),
        spotNumber: z.string().meta({ example: '101' }),
        status: SpotStatusSchema,
        bay: z
          .object({
            id: z.string().uuid().meta({ example: BAY_ID_EXAMPLE }),
            label: z.string().meta({ example: 'A' }),
            floor: z.object({
              id: z.string().uuid().meta({ example: FLOOR_ID_EXAMPLE }),
              number: z.number().int().nonnegative().meta({ example: 1 }),
              label: z.string().nullable().meta({ example: 'Ground Level' })
            })
          })
          .describe('Bay (with parent floor) the spot belongs to.')
      })
      .describe('Spot the vehicle is currently parked in.')
  })
  .describe(
    'Active parking session for a license plate with full spot/bay/floor location context.'
  );
export type CarLocationResponse = z.infer<typeof CarLocationResponseSchema>;

export const FeeBreakdownSchema = z
  .object({
    durationMinutes: z
      .number()
      .int()
      .nonnegative()
      .describe('Total minutes the vehicle was parked.')
      .meta({ example: 75 }),
    billedHours: z
      .number()
      .int()
      .positive()
      .describe('Hours billed. Partial hours round up to the next hour.')
      .meta({ example: 2 }),
    ratePerHourCents: z
      .number()
      .int()
      .nonnegative()
      .describe('Per-hour rate in cents, sourced from HOURLY_RATE_CENTS.')
      .meta({ example: 250 }),
    amountCents: z
      .number()
      .int()
      .nonnegative()
      .describe('Total amount due in cents (billedHours * ratePerHourCents).')
      .meta({ example: 500 })
  })
  .describe('Breakdown of the fee charged on check-out.')
  .meta({ id: 'FeeBreakdown' });
export type FeeBreakdown = z.infer<typeof FeeBreakdownSchema>;

export const CheckOutResponseSchema = ParkingSessionResponseSchema.extend({
  fee: FeeBreakdownSchema
}).describe('Closed parking session enriched with the fee breakdown.');
export type CheckOutResponse = z.infer<typeof CheckOutResponseSchema>;
