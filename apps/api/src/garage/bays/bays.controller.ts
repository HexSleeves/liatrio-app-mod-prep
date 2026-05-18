import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { BaysService } from './bays.service';
import { CreateBayDto, ListBaysQueryDto } from './bays.dto';

@ApiTags('bays')
@Controller('bays')
export class BaysController {
  constructor(private readonly baysService: BaysService) {}

  @Post()
  @ApiOperation({ summary: 'Create a bay on a floor' })
  create(@Body() body: CreateBayDto) {
    return this.baysService.create(body);
  }

  @Get()
  @ApiOperation({ summary: 'List bays, optionally filtered by floor' })
  list(@Query() query: ListBaysQueryDto) {
    return this.baysService.list(query.floorId);
  }
}
