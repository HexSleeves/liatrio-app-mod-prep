import { z } from 'zod';

export const HealthResponseSchema = z
  .object({
    status: z
      .literal('ok')
      .describe('Always "ok" when the API and its dependencies are healthy.')
      .meta({ example: 'ok' }),
    service: z
      .literal('api')
      .describe('Service identifier returned by the probe.')
      .meta({ example: 'api' })
  })
  .describe('Liveness/readiness response for GET /health.');
export type HealthResponse = z.infer<typeof HealthResponseSchema>;
