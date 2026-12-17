import { Global, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { MailModule } from '@nestjs/mail';
import type { Env } from '../config/env.js';
import { mailTransport } from './mail-transport.js';
import { NotificationsService } from './notifications.service.js';

@Global()
@Module({
  imports: [
    MailModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService<Env, true>) => {
        const env = Object.fromEntries(
          (
            [
              'MAIL_TRANSPORT',
              'MAIL_DIRECTORY',
              'SMTP_URL',
              'RESEND_API_KEY',
            ] as const
          ).map((k) => [k, config.get(k, { infer: true })]),
        ) as unknown as Env;
        return {
          transport: mailTransport(env),
          from: config.get('MAIL_FROM', { infer: true }),
        };
      },
    }),
  ],
  providers: [NotificationsService],
  exports: [NotificationsService],
})
export class NotificationsModule {}
