import { PodcastsModule } from '../podcasts/podcasts.module';
import { UsersModule } from '../users/users.module';
import { forwardRef, Module } from '@nestjs/common';
import { ConversationsService } from './conversations.service';
import { ConversationsController } from './conversations.controller';
import { RelationalConversationPersistenceModule } from './infrastructure/persistence/relational/relational-persistence.module';

@Module({
  imports: [
    forwardRef(() => PodcastsModule),
    forwardRef(() => UsersModule),

    // import modules, etc.
    RelationalConversationPersistenceModule,
  ],
  controllers: [ConversationsController],
  providers: [ConversationsService],
  exports: [ConversationsService, RelationalConversationPersistenceModule],
})
export class ConversationsModule {}
