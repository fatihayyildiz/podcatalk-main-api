import { Module } from '@nestjs/common';

import { SocketGateway } from './socket.gateway';
import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [ConfigModule.forRoot()],
  controllers: [],
  providers: [SocketGateway],
})
export class SocketModule {}
