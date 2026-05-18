import { z } from 'zod';

export const ApiErrorSchema = z
  .object({
    statusCode: z
      .number()
      .int()
      .describe('HTTP status code mirrored in the response body.')
      .meta({ example: 400 }),
    message: z
      .union([z.string(), z.array(z.string())])
      .describe(
        'Human-readable error message. Validation failures may return an array of issues.'
      )
      .meta({ example: 'Validation failed' }),
    error: z
      .string()
      .optional()
      .describe('Short error name (e.g. "Bad Request", "Conflict").')
      .meta({ example: 'Bad Request' })
  })
  .describe('Standard error envelope returned by all non-2xx responses.')
  .meta({ id: 'ApiError' });
export type ApiError = z.infer<typeof ApiErrorSchema>;
