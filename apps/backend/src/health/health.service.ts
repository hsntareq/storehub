import { Injectable } from '@nestjs/common';

@Injectable()
export class HealthService {
  check() {
    return {
      status: 'ok',
      uptime: Math.floor(process.uptime()),
      version: '1.0.0',
    };
  }
}
