import { Inject, Injectable } from '@nestjs/common';
import {
  documentUrl,
  type DownloadGranted,
  type SubmissionAccepted,
} from '@anexgate/contracts';
import { CaptchaService } from '../captcha/captcha.service.js';
import {
  SubmissionsRepository,
  type SubmissionMeta,
  type SubmissionType,
} from '../database/submissions.repository.js';
import { NotificationsService } from '../notifications/notifications.service.js';

/** The confirmation shown after each form (the live site's Django messages are not in the dump). */
const MESSAGES: Record<SubmissionType, string> = {
  contact:
    'Thank you for contacting us. Our team will get back to you shortly.',
  support:
    'Thank you. Your request has been submitted and our team will contact you shortly.',
  partner:
    'Thank you for your interest in partnering with AnexGATE. Our team will get in touch with you.',
  download: 'Thank you. Your download will start now.',
};

type WithCaptcha = { captchaId: string; captchaAnswer: string };

@Injectable()
export class FormsService {
  constructor(
    @Inject(CaptchaService) private readonly captcha: CaptchaService,
    @Inject(SubmissionsRepository)
    private readonly submissions: SubmissionsRepository,
    @Inject(NotificationsService)
    private readonly notifications: NotificationsService,
  ) {}

  /** Checks the captcha, then stores the form without it. */
  async submit<T extends WithCaptcha>(
    type: SubmissionType,
    form: T,
    meta: SubmissionMeta,
  ): Promise<SubmissionAccepted> {
    const { captchaId, captchaAnswer, ...payload } = form;
    this.captcha.assertValid(captchaId, captchaAnswer);
    return this.accept(type, payload, meta);
  }

  /** Stores a form that has no captcha (the partner application never had one) and notifies the team. */
  async accept(
    type: SubmissionType,
    payload: Record<string, unknown>,
    meta: SubmissionMeta,
  ): Promise<SubmissionAccepted> {
    const submission = this.submissions.create(type, payload, meta);
    await this.notifications.notify(submission);
    return { ok: true, id: submission.id, message: MESSAGES[type] };
  }

  async download<T extends WithCaptcha & { file: string }>(
    form: T,
    meta: SubmissionMeta,
  ): Promise<DownloadGranted> {
    const accepted = await this.submit('download', form, meta);
    return { ...accepted, url: documentUrl(form.file), file: form.file };
  }
}
