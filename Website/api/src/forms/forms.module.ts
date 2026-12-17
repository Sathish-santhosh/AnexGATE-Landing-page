import { Module } from '@nestjs/common';
import { CaptchaModule } from '../captcha/captcha.module.js';
import { FormsController } from './forms.controller.js';
import { FormsService } from './forms.service.js';

@Module({
  imports: [CaptchaModule],
  controllers: [FormsController],
  providers: [FormsService],
})
export class FormsModule {}
