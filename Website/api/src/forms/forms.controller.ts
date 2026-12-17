import { Body, Controller, HttpCode, Inject, Post, Req } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiOkResponse,
  ApiTags,
  ApiTooManyRequestsResponse,
} from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import {
  contactSchema,
  downloadRequestSchema,
  partnerSchema,
  supportRequestSchema,
  type ContactRequest,
  type DownloadGranted,
  type DownloadRequest,
  type PartnerRequest,
  type SubmissionAccepted,
  type SupportRequest,
} from '@anexgate/contracts';
import type { Request } from 'express';
import { FormsService } from './forms.service.js';

const meta = (req: Request) => ({
  ip: req.ip ?? null,
  userAgent: req.get('user-agent') ?? null,
});

/**
 * The site's forms. Each one is validated with the schema the web app validates with (from
 * @anexgate/contracts) and rate limited per IP; contact and downloads need a fresh captcha, as on
 * the live site.
 */
@ApiTags('forms')
@ApiBadRequestResponse({
  description:
    'Invalid fields ("field: message" strings) or a wrong captcha (code "captcha_invalid").',
})
@ApiTooManyRequestsResponse({
  description: 'Too many submissions from this IP.',
})
@Throttle({ default: { limit: 5, ttl: 60_000 } })
@Controller()
export class FormsController {
  constructor(@Inject(FormsService) private readonly forms: FormsService) {}

  /** Contact Us (/support/contact/). */
  @Post('contact')
  @HttpCode(201)
  @ApiOkResponse({ description: 'Stored and forwarded to the team.' })
  contact(
    @Body({ schema: contactSchema }) body: ContactRequest,
    @Req() req: Request,
  ): Promise<SubmissionAccepted> {
    return this.forms.submit('contact', body, meta(req));
  }

  /**
   * AnexCare subscription (/support/anexCare/) and renewal request (/support/renewal-request/).
   * Like the live forms, these have no captcha, so they get the tighter rate limit.
   */
  @Post('support-requests')
  @Throttle({ default: { limit: 3, ttl: 60_000 } })
  @HttpCode(201)
  supportRequest(
    @Body({ schema: supportRequestSchema }) body: SupportRequest,
    @Req() req: Request,
  ): Promise<SubmissionAccepted> {
    return this.forms.accept('support', body, meta(req));
  }

  /**
   * Become a partner (/information/become-partner/). The live form had no captcha, so this one
   * has none either; it gets a tighter rate limit instead.
   */
  @Post('partner-applications')
  @Throttle({ default: { limit: 3, ttl: 60_000 } })
  @HttpCode(201)
  partnerApplication(
    @Body({ schema: partnerSchema }) body: PartnerRequest,
    @Req() req: Request,
  ): Promise<SubmissionAccepted> {
    return this.forms.accept('partner', body, meta(req));
  }

  /** The datasheet and case-study download popup: records the lead and returns the file's URL. */
  @Post('downloads')
  @HttpCode(201)
  download(
    @Body({ schema: downloadRequestSchema }) body: DownloadRequest,
    @Req() req: Request,
  ): Promise<DownloadGranted> {
    return this.forms.download(body, meta(req));
  }
}
