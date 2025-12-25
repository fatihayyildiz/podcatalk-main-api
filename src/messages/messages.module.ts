import { ConversationsModule } from '../conversations/conversations.module';
import { Module } from '@nestjs/common';
import { MessagesService } from './messages.service';
import { MessagesController } from './messages.controller';
import { RelationalMessagePersistenceModule } from './infrastructure/persistence/relational/relational-persistence.module';
import { OpeanaiUsagesModule } from '../opeanai-usages/opeanai-usages.module';

@Module({
  imports: [
    ConversationsModule,
    OpeanaiUsagesModule,

    // import modules, etc.
    RelationalMessagePersistenceModule,
  ],
  controllers: [MessagesController],
  providers: [MessagesService],
  exports: [MessagesService, RelationalMessagePersistenceModule],
})
export class MessagesModule {}
