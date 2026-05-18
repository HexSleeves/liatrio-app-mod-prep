import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import {
  CheckInSchema,
  CheckOutSchema,
  type CheckInInput,
  type CheckOutInput
} from '@repo/shared';
import { ZodValidationPipe } from '../common/zod-validation.pipe';
import { ParkingService } from './parking.service';

@Controller('cars')
export class ParkingController {
  constructor(private readonly parkingService: ParkingService) {}

  @Post('check-in')
  checkIn(@Body(new ZodValidationPipe(CheckInSchema)) body: CheckInInput) {
    return this.parkingService.checkIn(body);
  }

  @Post('check-out')
  @HttpCode(200)
  checkOut(@Body(new ZodValidationPipe(CheckOutSchema)) body: CheckOutInput) {
    return this.parkingService.checkOut(body);
  }
}
