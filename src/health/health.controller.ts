import { Controller, Get } from '@nestjs/common';
import {
  HealthCheck,
  HealthCheckService,
  PrismaHealthIndicator,
} from '@nestjs/terminus';
import { PrismaService } from '../infra/database/prisma.service';

@Controller('health')
export class HealthController {
  constructor(
    private readonly healthCheckService: HealthCheckService,
    private readonly prismaHealthIndicator: PrismaHealthIndicator,
    private readonly prismaClient: PrismaService,
  ) {}

  @Get('live')
  @HealthCheck()
  liveHealthCheck() {
    return this.healthCheckService.check([]);
  }

  @Get('ready')
  @HealthCheck()
  readyHealthCheck() {
    return this.healthCheckService.check([
      this.prismaHealthIndicator.pingCheck('database', this.prismaClient),
    ]);
  }
}
