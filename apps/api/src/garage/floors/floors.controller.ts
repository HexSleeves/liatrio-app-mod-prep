import { Body, Controller, Get, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { FloorsService } from './floors.service';
import { CreateFloorDto } from './floors.dto';

@ApiTags('floors')
@Controller('floors')
export class FloorsController {
  constructor(private readonly floorsService: FloorsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a floor' })
  create(@Body() body: CreateFloorDto) {
    return this.floorsService.create(body);
  }

  @Get()
  @ApiOperation({ summary: 'List all floors' })
  list() {
    return this.floorsService.list();
  }
}
