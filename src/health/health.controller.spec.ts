import { ServiceUnavailableException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { TerminusModule } from '@nestjs/terminus';
import { PrismaService } from '../infra/database/prisma.service';
import { HealthController } from './health.controller';

describe('HealthController', () => {
  let controller: HealthController;
  const prisma = {
    $runCommandRaw: jest
      .fn()
      .mockRejectedValue(new Error('Use the mongodb provider')),
    $queryRawUnsafe: jest.fn(),
  };

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      imports: [TerminusModule],
      controllers: [HealthController],
      providers: [{ provide: PrismaService, useValue: prisma }],
    }).compile();

    controller = module.get(HealthController);
  });

  it('live returns ok', async () => {
    await expect(controller.liveHealthCheck()).resolves.toMatchObject({
      status: 'ok',
    });
  });

  it('ready returns ok when the database is up', async () => {
    prisma.$queryRawUnsafe.mockResolvedValue([]);

    await expect(controller.readyHealthCheck()).resolves.toMatchObject({
      status: 'ok',
      info: { database: { status: 'up' } },
    });
  });

  it('ready throws 503 when the database is down', async () => {
    prisma.$queryRawUnsafe.mockRejectedValue(new Error('ECONNREFUSED'));

    await expect(controller.readyHealthCheck()).rejects.toThrow(
      ServiceUnavailableException,
    );
  });
});
