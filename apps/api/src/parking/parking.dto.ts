import {
  CheckInSchema,
  CheckOutResponseSchema,
  CheckOutSchema,
  ParkingSessionResponseSchema
} from '@repo/shared';
import { createZodDto } from 'nestjs-zod';

export class CheckInDto extends createZodDto(CheckInSchema) {}
export class CheckOutDto extends createZodDto(CheckOutSchema) {}
export class ParkingSessionResponseDto extends createZodDto(
  ParkingSessionResponseSchema
) {}
export class CheckOutResponseDto extends createZodDto(CheckOutResponseSchema) {}
