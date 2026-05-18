import { Body, Controller, Get, Post } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBody,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags
} from '@nestjs/swagger';
import { ApiErrorDto } from '../../common/api-error.dto';
import { CreateFloorDto, FloorResponseDto } from './floors.dto';
import { FloorsService } from './floors.service';

@ApiTags('floors')
@Controller('floors')
export class FloorsController {
  constructor(private readonly floorsService: FloorsService) {}

  @Post()
  @ApiOperation({
    summary: 'Create a floor',
    description:
      'Adds a new floor to the garage. Floor numbers must be unique across the garage. Lower numbers are picked first when auto-assigning a spot on check-in.'
  })
  @ApiBody({
    type: CreateFloorDto,
    examples: {
      labelled: {
        summary: 'Floor with a label',
        value: { number: 1, label: 'Ground Level' }
      },
      bare: {
        summary: 'Floor without a label',
        value: { number: 2 }
      }
    }
  })
  @ApiCreatedResponse({
    description: 'Floor was created.',
    type: FloorResponseDto
  })
  @ApiBadRequestResponse({
    description: 'Validation failed (e.g. negative number, label too long).',
    type: ApiErrorDto
  })
  @ApiConflictResponse({
    description: 'A floor with this number already exists.',
    type: ApiErrorDto
  })
  create(@Body() body: CreateFloorDto) {
    return this.floorsService.create(body);
  }

  @Get()
  @ApiOperation({
    summary: 'List all floors',
    description: 'Returns every floor ordered by floor number, ascending.'
  })
  @ApiOkResponse({
    description: 'List of floors.',
    type: FloorResponseDto,
    isArray: true
  })
  list() {
    return this.floorsService.list();
  }
}
