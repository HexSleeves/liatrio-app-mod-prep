import {
  CarLocationResponseSchema,
  CheckInSchema,
  CheckOutResponseSchema,
  CheckOutSchema,
  LicensePlatePathSchema,
  ParkingSessionResponseSchema
} from '@repo/shared';
import { createZodDto } from 'nestjs-zod';

export class CheckInDto extends createZodDto(CheckInSchema) {}
export class CheckOutDto extends createZodDto(CheckOutSchema) {}
export class LicensePlatePathDto extends createZodDto(LicensePlatePathSchema) {}
export class ParkingSessionResponseDto extends createZodDto(
  ParkingSessionResponseSchema
) {}
export class CheckOutResponseDto extends createZodDto(CheckOutResponseSchema) {}
export class CarLocationResponseDto extends createZodDto(
  CarLocationResponseSchema
) {}
