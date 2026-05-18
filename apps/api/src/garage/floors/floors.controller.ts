import { Body, Controller, Get, Post } from '@nestjs/common';
import { CreateFloorSchema, type CreateFloorInput } from '@repo/shared';
import { ZodValidationPipe } from '../../common/zod-validation.pipe';
import { FloorsService } from './floors.service';

@Controller('floors')
export class FloorsController {
  constructor(private readonly floorsService: FloorsService) {}

  @Post()
  create(
    @Body(new ZodValidationPipe(CreateFloorSchema)) body: CreateFloorInput
  ) {
    return this.floorsService.create(body);
  }

  @Get()
  list() {
    return this.floorsService.list();
  }
}
