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
  CreateSpotSchema,
  ListSpotsQuerySchema,
  UpdateSpotStatusSchema,
  type CreateSpotInput,
  type ListSpotsQuery,
  type UpdateSpotStatusInput
} from '@repo/shared';
import { ZodValidationPipe } from '../../common/zod-validation.pipe';
import { SpotsService } from './spots.service';

@Controller('spots')
export class SpotsController {
  constructor(private readonly spotsService: SpotsService) {}

  @Post()
  create(@Body(new ZodValidationPipe(CreateSpotSchema)) body: CreateSpotInput) {
    return this.spotsService.create(body);
  }

  @Get()
  list(
    @Query(new ZodValidationPipe(ListSpotsQuerySchema)) query: ListSpotsQuery
  ) {
    return this.spotsService.list(query.available);
  }

  @Get(':id')
  findById(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.spotsService.findById(id);
  }

  @Patch(':id')
  updateStatus(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body(new ZodValidationPipe(UpdateSpotStatusSchema))
    body: UpdateSpotStatusInput
  ) {
    return this.spotsService.updateStatus(id, body.status);
  }
}
