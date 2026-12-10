import { Module } from '@nestjs/common';
import { AuthController } from './controllers/auth.controller.js';
import { DiagramsController } from './controllers/diagrams.controller.js';
import { PrintersController } from './controllers/printers.controller.js';
import { ProxyController } from './controllers/proxy.controller.js';
import { UtilityController } from './controllers/utility.controller.js';

@Module({
  controllers: [AuthController, DiagramsController, PrintersController, ProxyController, UtilityController],
})
export class AppModule {}
