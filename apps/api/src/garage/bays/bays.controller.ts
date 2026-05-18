import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBody,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags
} from '@nestjs/swagger';
import { ApiErrorDto } from '../../common/api-error.dto';
import { BayResponseDto, CreateBayDto, ListBaysQueryDto } from './bays.dto';
import { BaysService } from './bays.service';

@ApiTags('bays')
@Controller('bays')
export class BaysController {
  constructor(private readonly baysService: BaysService) {}

  @Post()
  @ApiOperation({
    summary: 'Create a bay on a floor',
    description:
      'Adds a new bay to an existing floor. Bay labels must be unique within the floor (e.g. "A", "B-12").'
  })
  @ApiBody({
    type: CreateBayDto,
    examples: {
      default: {
        summary: 'Bay "A" on floor 1',
        value: {
          floorId: '1f3e9d10-2b18-44a7-b6e7-2cbd1e7f0abc',
          label: 'A'
        }
      }
    }
  })
  @ApiCreatedResponse({
    description: 'Bay was created.',
    type: BayResponseDto
  })
  @ApiBadRequestResponse({
    description: 'Validation failed (e.g. missing label, invalid floorId).',
    type: ApiErrorDto
  })
  @ApiNotFoundResponse({
    description: 'Referenced floor does not exist.',
    type: ApiErrorDto
  })
  @ApiConflictResponse({
    description: 'A bay with this label already exists on the floor.',
    type: ApiErrorDto
  })
  create(@Body() body: CreateBayDto) {
    return this.baysService.create(body);
  }

  @Get()
  @ApiOperation({
    summary: 'List bays',
    description:
      'Returns all bays, optionally filtered by floor. Bays are sorted by floor number, then by label.'
  })
  @ApiOkResponse({
    description: 'List of bays.',
    type: BayResponseDto,
    isArray: true
  })
  list(@Query() query: ListBaysQueryDto) {
    return this.baysService.list(query.floorId);
  }
}
