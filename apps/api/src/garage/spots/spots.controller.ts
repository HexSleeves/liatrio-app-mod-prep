import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query
} from '@nestjs/common';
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
import { ApiErrorDto } from '../../common/api-error.dto';
import {
  CreateSpotDto,
  ListSpotsQueryDto,
  SpotResponseDto,
  UpdateSpotStatusDto
} from './spots.dto';
import { SpotsService } from './spots.service';

const SPOT_ID_EXAMPLE = '8c1f0e3b-9d24-4ae5-8e7c-4d4f1c3a9d12';

@ApiTags('spots')
@Controller('spots')
export class SpotsController {
  constructor(private readonly spotsService: SpotsService) {}

  @Post()
  @ApiOperation({
    summary: 'Create a spot in a bay',
    description:
      'Adds a new parking spot to an existing bay. Spot numbers must be unique within the bay.'
  })
  @ApiBody({
    type: CreateSpotDto,
    examples: {
      default: {
        summary: 'Spot "101" in bay A',
        value: {
          bayId: '2a9e36b5-1d6a-4a8e-9f1f-7d2e6f5cabcd',
          spotNumber: '101'
        }
      }
    }
  })
  @ApiCreatedResponse({
    description: 'Spot was created and starts out available.',
    type: SpotResponseDto
  })
  @ApiBadRequestResponse({
    description: 'Validation failed (e.g. invalid bayId, empty spotNumber).',
    type: ApiErrorDto
  })
  @ApiNotFoundResponse({
    description: 'Referenced bay does not exist.',
    type: ApiErrorDto
  })
  @ApiConflictResponse({
    description: 'A spot with this number already exists in the bay.',
    type: ApiErrorDto
  })
  create(@Body() body: CreateSpotDto) {
    return this.spotsService.create(body);
  }

  @Get()
  @ApiOperation({
    summary: 'List spots',
    description:
      'Returns every spot in the garage along with its parent bay and floor. Optionally filter by availability with `?available=true|false`.'
  })
  @ApiOkResponse({
    description: 'List of spots.',
    type: SpotResponseDto,
    isArray: true
  })
  list(@Query() query: ListSpotsQueryDto) {
    return this.spotsService.list(query.available);
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Fetch a single spot by id',
    description:
      'Looks up a spot by its UUID. Returns 404 when the id does not exist.'
  })
  @ApiParam({
    name: 'id',
    format: 'uuid',
    description: 'Spot UUID.',
    example: SPOT_ID_EXAMPLE
  })
  @ApiOkResponse({
    description: 'Spot details with bay + floor inlined.',
    type: SpotResponseDto
  })
  @ApiNotFoundResponse({
    description: 'No spot with that id.',
    type: ApiErrorDto
  })
  findById(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.spotsService.findById(id);
  }

  @Patch(':id')
  @ApiOperation({
    summary: 'Manually update the status of a spot',
    description:
      'Overrides a spot\'s status. Use sparingly — normal check-in/check-out already manages availability. Useful for marking a spot out-of-service or recovering from inconsistent state.'
  })
  @ApiParam({
    name: 'id',
    format: 'uuid',
    description: 'Spot UUID.',
    example: SPOT_ID_EXAMPLE
  })
  @ApiBody({
    type: UpdateSpotStatusDto,
    examples: {
      occupy: {
        summary: 'Mark occupied',
        value: { status: 'occupied' }
      },
      free: {
        summary: 'Mark available',
        value: { status: 'available' }
      }
    }
  })
  @ApiOkResponse({
    description: 'Spot status was updated.',
    type: SpotResponseDto
  })
  @ApiBadRequestResponse({
    description: 'Invalid status value.',
    type: ApiErrorDto
  })
  @ApiNotFoundResponse({
    description: 'No spot with that id.',
    type: ApiErrorDto
  })
  updateStatus(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() body: UpdateSpotStatusDto
  ) {
    return this.spotsService.updateStatus(id, body.status);
  }
}
