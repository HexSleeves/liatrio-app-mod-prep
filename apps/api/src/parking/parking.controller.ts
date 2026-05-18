import { Body, Controller, Get, HttpCode, Param, Post } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBody,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags
} from '@nestjs/swagger';
import { ApiErrorDto } from '../common/api-error.dto';
import {
  CarLocationResponseDto,
  CheckInDto,
  CheckOutDto,
  CheckOutResponseDto,
  LicensePlatePathDto,
  ParkingSessionResponseDto
} from './parking.dto';
import { ParkingService } from './parking.service';

@ApiTags('parking')
@Controller('cars')
export class ParkingController {
  constructor(private readonly parkingService: ParkingService) {}

  @Post('check-in')
  @ApiOperation({
    summary: 'Check a car into a parking spot',
    description:
      'Opens a parking session for the given license plate. Pass `spotId` to claim a specific spot, or omit it to auto-assign the lowest-numbered available spot (floor → bay → spot order). The spot row is locked for the duration of the transaction to keep concurrent check-ins safe.'
  })
  @ApiBody({
    type: CheckInDto,
    examples: {
      autoAssign: {
        summary: 'Auto-assign a spot',
        value: { licensePlate: 'ABC-1234' }
      },
      specificSpot: {
        summary: 'Park in a specific spot',
        value: {
          licensePlate: 'ABC-1234',
          spotId: '8c1f0e3b-9d24-4ae5-8e7c-4d4f1c3a9d12'
        }
      }
    }
  })
  @ApiCreatedResponse({
    description: 'Session opened. The spot is now marked occupied.',
    type: ParkingSessionResponseDto
  })
  @ApiBadRequestResponse({
    description: 'Validation failed (e.g. missing plate, malformed spotId).',
    type: ApiErrorDto
  })
  @ApiNotFoundResponse({
    description: 'Requested `spotId` does not exist.',
    type: ApiErrorDto
  })
  @ApiConflictResponse({
    description:
      'No available spots, the requested spot is already occupied, or this plate already has an active session.',
    type: ApiErrorDto
  })
  checkIn(@Body() body: CheckInDto) {
    return this.parkingService.checkIn(body);
  }

  @Post('check-out')
  @HttpCode(200)
  @ApiOperation({
    summary: 'Check a car out of its parking spot',
    description:
      'Closes the active session for the given license plate, frees the spot, and returns the session along with a fee breakdown. Partial hours round up to the next billed hour at `HOURLY_RATE_CENTS`.'
  })
  @ApiBody({
    type: CheckOutDto,
    examples: {
      default: {
        summary: 'Check out by plate',
        value: { licensePlate: 'ABC-1234' }
      }
    }
  })
  @ApiOkResponse({
    description: 'Session closed; fee breakdown attached.',
    type: CheckOutResponseDto
  })
  @ApiBadRequestResponse({
    description: 'Validation failed (e.g. missing plate).',
    type: ApiErrorDto
  })
  @ApiConflictResponse({
    description: 'No active session was found for this plate.',
    type: ApiErrorDto
  })
  checkOut(@Body() body: CheckOutDto) {
    return this.parkingService.checkOut(body);
  }

  @Get(':licensePlate')
  @ApiOperation({
    summary: 'Look up the active parking session for a license plate',
    description:
      'Returns the active session for the given plate plus the full spot/bay/floor location. The plate match is case-insensitive (input is uppercased before lookup). Only active sessions (not yet checked out) are considered.'
  })
  @ApiParam({
    name: 'licensePlate',
    description: 'License plate to look up. Case-insensitive; 1–16 characters.',
    example: 'ABC-1234'
  })
  @ApiOkResponse({
    description: 'Active session with nested spot/bay/floor location.',
    type: CarLocationResponseDto
  })
  @ApiBadRequestResponse({
    description: 'Validation failed (e.g. empty or oversized plate).',
    type: ApiErrorDto
  })
  @ApiNotFoundResponse({
    description: 'No active session exists for this plate.',
    type: ApiErrorDto
  })
  findByPlate(@Param() params: LicensePlatePathDto) {
    return this.parkingService.findActiveByPlate(params.licensePlate);
  }
}
