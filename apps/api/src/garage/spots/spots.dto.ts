import {
  CreateSpotSchema,
  ListSpotsQuerySchema,
  UpdateSpotStatusSchema
} from '@repo/shared';
import { createZodDto } from 'nestjs-zod';

export class CreateSpotDto extends createZodDto(CreateSpotSchema) {}
export class ListSpotsQueryDto extends createZodDto(ListSpotsQuerySchema) {}
export class UpdateSpotStatusDto extends createZodDto(UpdateSpotStatusSchema) {}
