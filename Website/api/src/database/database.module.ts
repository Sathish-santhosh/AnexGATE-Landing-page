import { Global, Module } from '@nestjs/common';
import { SubmissionsRepository } from './submissions.repository.js';

@Global()
@Module({
  providers: [SubmissionsRepository],
  exports: [SubmissionsRepository],
})
export class DatabaseModule {}
