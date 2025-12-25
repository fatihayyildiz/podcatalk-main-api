import { Conversation } from '../../../../domain/conversation';
import { PodcastMapper } from '../../../../../podcasts/infrastructure/persistence/relational/mappers/podcast.mapper';

import { UserMapper } from '../../../../../users/infrastructure/persistence/relational/mappers/user.mapper';

import { ConversationEntity } from '../entities/conversation.entity';

export class ConversationMapper {
  static toDomain(raw: ConversationEntity): Conversation {
    const domainEntity = new Conversation();
    if (raw.podcast) {
      domainEntity.podcast = PodcastMapper.toDomain(raw.podcast);
    }

    domainEntity.title = raw.title;

    domainEntity.aiPlatform = raw.aiPlatform;

    if (raw.user) {
      domainEntity.user = UserMapper.toDomain(raw.user);
    }

    domainEntity.id = raw.id;
    domainEntity.createdAt = raw.createdAt;
    domainEntity.updatedAt = raw.updatedAt;

    return domainEntity;
  }

  static toPersistence(domainEntity: Conversation): ConversationEntity {
    const persistenceEntity = new ConversationEntity();
    if (domainEntity.podcast) {
      persistenceEntity.podcast = PodcastMapper.toPersistence(
        domainEntity.podcast,
      );
    }

    persistenceEntity.title = domainEntity.title;

    persistenceEntity.aiPlatform = domainEntity.aiPlatform;

    if (domainEntity.user) {
      persistenceEntity.user = UserMapper.toPersistence(domainEntity.user);
    }

    if (domainEntity.id) {
      persistenceEntity.id = domainEntity.id;
    }
    persistenceEntity.createdAt = domainEntity.createdAt;
    persistenceEntity.updatedAt = domainEntity.updatedAt;

    return persistenceEntity;
  }
}
