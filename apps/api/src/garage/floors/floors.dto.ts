import { CreateFloorSchema, FloorResponseSchema } from '@repo/shared';
import { createZodDto } from 'nestjs-zod';

export class CreateFloorDto extends createZodDto(CreateFloorSchema) {}
export class FloorResponseDto extends createZodDto(FloorResponseSchema) {}
