import {
  Inject,
  Injectable,
  NotFoundException,
  UnauthorizedException,
  type CanActivate,
  type ExecutionContext,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Request } from 'express';
import { createHash, timingSafeEqual } from 'node:crypto';
import type { Env } from '../config/env.js';

const digest = (v: string) => createHash('sha256').update(v).digest();

/** Lets a request through when its x-api-key header matches ADMIN_API_KEY; without the key set, the admin API does not exist. */
@Injectable()
export class ApiKeyGuard implements CanActivate {
  constructor(
    @Inject(ConfigService) private readonly config: ConfigService<Env, true>,
  ) {}

  canActivate(context: ExecutionContext): boolean {
    const key = this.config.get('ADMIN_API_KEY', { infer: true });
    if (!key) throw new NotFoundException();
    const given =
      context.switchToHttp().getRequest<Request>().get('x-api-key') ?? '';
    // Comparing digests keeps the comparison constant-time whatever the lengths.
    if (!timingSafeEqual(digest(given), digest(key)))
      throw new UnauthorizedException('Invalid API key');
    return true;
  }
}
