import { Controller, Get, ServiceUnavailableException } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { HealthResponse } from '@repo/shared';
import { DatabaseService } from '../database/database.service';

@ApiTags('health')
@Controller('health')
export class HealthController {
  constructor(private readonly databaseService: DatabaseService) {}

  @Get()
  @ApiOperation({ summary: 'Service + database health probe' })
  async getHealth(): Promise<HealthResponse> {
    const connected = await this.databaseService.ping();

    if (!connected) {
      throw new ServiceUnavailableException('database unavailable');
    }

    return { status: 'ok', service: 'api' };
  }
}
