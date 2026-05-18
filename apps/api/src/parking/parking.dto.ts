import { CheckInSchema, CheckOutSchema } from '@repo/shared';
import { createZodDto } from 'nestjs-zod';

export class CheckInDto extends createZodDto(CheckInSchema) {}
export class CheckOutDto extends createZodDto(CheckOutSchema) {}
