import { Controller, Get, ServiceUnavailableException } from '@nestjs/common';
import {
  ApiOkResponse,
  ApiOperation,
  ApiServiceUnavailableResponse,
  ApiTags
} from '@nestjs/swagger';
import { HealthResponse } from '@repo/shared';
import { ApiErrorDto } from '../common/api-error.dto';
import { DatabaseService } from '../database/database.service';
import { HealthResponseDto } from './health.dto';

@ApiTags('health')
@Controller('health')
export class HealthController {
  constructor(private readonly databaseService: DatabaseService) {}

  @Get()
  @ApiOperation({
    summary: 'Liveness + database probe',
    description:
      'Returns `{ status: "ok", service: "api" }` when the API process is healthy AND it can reach Postgres. Use this for load balancer health checks and Kubernetes readiness/liveness probes. Responds 503 if the database is unreachable.'
  })
  @ApiOkResponse({
    description: 'API and database are reachable.',
    type: HealthResponseDto
  })
  @ApiServiceUnavailableResponse({
    description: 'Database ping failed; the API should be treated as down.',
    type: ApiErrorDto
  })
  async getHealth(): Promise<HealthResponse> {
    const connected = await this.databaseService.ping();

    if (!connected) {
      throw new ServiceUnavailableException('database unavailable');
    }

    return { status: 'ok', service: 'api' };
  }
}
