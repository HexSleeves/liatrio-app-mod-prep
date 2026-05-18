import { CreateFloorSchema } from '@repo/shared';
import { createZodDto } from 'nestjs-zod';

export class CreateFloorDto extends createZodDto(CreateFloorSchema) {}
