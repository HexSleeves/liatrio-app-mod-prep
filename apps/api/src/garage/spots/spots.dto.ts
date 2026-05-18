import {
  CreateSpotSchema,
  ListSpotsQuerySchema,
  SpotResponseSchema,
  UpdateSpotStatusSchema
} from '@repo/shared';
import { createZodDto } from 'nestjs-zod';

export class CreateSpotDto extends createZodDto(CreateSpotSchema) {}
export class ListSpotsQueryDto extends createZodDto(ListSpotsQuerySchema) {}
export class UpdateSpotStatusDto extends createZodDto(UpdateSpotStatusSchema) {}
export class SpotResponseDto extends createZodDto(SpotResponseSchema) {}
