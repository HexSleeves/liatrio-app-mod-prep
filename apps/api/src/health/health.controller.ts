import { Controller, Get } from '@nestjs/common';
import { HealthResponse } from '@repo/shared';

@Controller('health')
export class HealthController {
  @Get()
  getHealth(): HealthResponse {
    return { status: 'ok', service: 'api' };
  }
}
