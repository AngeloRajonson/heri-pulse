import { Module } from '@nestjs/common';
import { WallboardController } from './wallboard.controller';
import { WallboardGateway } from './wallboard.gateway';

@Module({ controllers: [WallboardController], providers: [WallboardGateway], exports: [WallboardGateway] })
export class WallboardModule {}
