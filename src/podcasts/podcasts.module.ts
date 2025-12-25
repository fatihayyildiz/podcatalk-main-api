import { ConversationsModule } from '../conversations/conversations.module';
import { UsersModule } from '../users/users.module';
import { Module, forwardRef } from '@nestjs/common';
import { PodcastsService } from './podcasts.service';
import { PodcastsController } from './podcasts.controller';
import { RelationalPodcastPersistenceModule } from './infrastructure/persistence/relational/relational-persistence.module';
import { OpeanaiUsagesModule } from '../opeanai-usages/opeanai-usages.module';

@Module({
  imports: [
    forwardRef(() => ConversationsModule),
    forwardRef(() => UsersModule),
    OpeanaiUsagesModule,

    // import modules, etc.
    RelationalPodcastPersistenceModule,
  ],
  controllers: [PodcastsController],
  providers: [PodcastsService],
  exports: [PodcastsService, RelationalPodcastPersistenceModule],
})
export class PodcastsModule {}
