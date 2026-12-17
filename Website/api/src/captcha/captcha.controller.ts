import { Controller, Get, Header, Inject } from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import type { CaptchaChallenge } from '@anexgate/contracts';
import { CaptchaService } from './captcha.service.js';

@ApiTags('captcha')
@Controller('captcha')
export class CaptchaController {
  constructor(
    @Inject(CaptchaService) private readonly captcha: CaptchaService,
  ) {}

  @Get()
  @Header('Cache-Control', 'no-store')
  // Every form loads one, and "Refresh" asks for another, so this allows more than the forms do.
  @Throttle({ default: { limit: 30, ttl: 60_000 } })
  @ApiOkResponse({
    description:
      'A new captcha: an id to send back with the answer, and an SVG image as a data URL.',
  })
  create(): CaptchaChallenge {
    return this.captcha.create();
  }
}
