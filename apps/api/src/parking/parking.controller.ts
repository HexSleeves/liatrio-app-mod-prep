import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { CheckInDto, CheckOutDto } from './parking.dto';
import { ParkingService } from './parking.service';

@ApiTags('parking')
@Controller('cars')
export class ParkingController {
  constructor(private readonly parkingService: ParkingService) {}

  @Post('check-in')
  @ApiOperation({ summary: 'Check a car into a parking spot' })
  checkIn(@Body() body: CheckInDto) {
    return this.parkingService.checkIn(body);
  }

  @Post('check-out')
  @HttpCode(200)
  @ApiOperation({ summary: 'Check a car out of its parking spot' })
  checkOut(@Body() body: CheckOutDto) {
    return this.parkingService.checkOut(body);
  }
}
