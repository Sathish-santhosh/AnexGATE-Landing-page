import { Module } from '@nestjs/common';
import { AdminController } from './admin.controller.js';
import { ApiKeyGuard } from './api-key.guard.js';

@Module({ controllers: [AdminController], providers: [ApiKeyGuard] })
export class AdminModule {}
