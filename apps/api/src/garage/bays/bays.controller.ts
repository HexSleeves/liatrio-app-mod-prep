import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import {
  CreateBaySchema,
  ListBaysQuerySchema,
  type CreateBayInput,
  type ListBaysQuery
} from '@repo/shared';
import { ZodValidationPipe } from '../../common/zod-validation.pipe';
import { BaysService } from './bays.service';

@Controller('bays')
export class BaysController {
  constructor(private readonly baysService: BaysService) {}

  @Post()
  create(@Body(new ZodValidationPipe(CreateBaySchema)) body: CreateBayInput) {
    return this.baysService.create(body);
  }

  @Get()
  list(
    @Query(new ZodValidationPipe(ListBaysQuerySchema)) query: ListBaysQuery
  ) {
    return this.baysService.list(query.floorId);
  }
}
