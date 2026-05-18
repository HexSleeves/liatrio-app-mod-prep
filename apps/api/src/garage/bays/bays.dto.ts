import {
  BayResponseSchema,
  CreateBaySchema,
  ListBaysQuerySchema
} from '@repo/shared';
import { createZodDto } from 'nestjs-zod';

export class CreateBayDto extends createZodDto(CreateBaySchema) {}
export class ListBaysQueryDto extends createZodDto(ListBaysQuerySchema) {}
export class BayResponseDto extends createZodDto(BayResponseSchema) {}
