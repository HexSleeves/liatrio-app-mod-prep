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
import { ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';
import { SpotsService } from './spots.service';
import {
  CreateSpotDto,
  ListSpotsQueryDto,
  UpdateSpotStatusDto
} from './spots.dto';

@ApiTags('spots')
@Controller('spots')
export class SpotsController {
  constructor(private readonly spotsService: SpotsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a spot in a bay' })
  create(@Body() body: CreateSpotDto) {
    return this.spotsService.create(body);
  }

  @Get()
  @ApiOperation({ summary: 'List spots, optionally filtered by availability' })
  list(@Query() query: ListSpotsQueryDto) {
    return this.spotsService.list(query.available);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Fetch a single spot by id' })
  @ApiParam({ name: 'id', format: 'uuid' })
  findById(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.spotsService.findById(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update the status of a spot' })
  @ApiParam({ name: 'id', format: 'uuid' })
  updateStatus(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() body: UpdateSpotStatusDto
  ) {
    return this.spotsService.updateStatus(id, body.status);
  }
}
