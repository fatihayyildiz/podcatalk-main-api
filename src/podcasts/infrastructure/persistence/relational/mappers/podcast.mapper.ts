import { Podcast } from '../../../../domain/podcast';
import { ConversationMapper } from '../../../../../conversations/infrastructure/persistence/relational/mappers/conversation.mapper';

import { UserMapper } from '../../../../../users/infrastructure/persistence/relational/mappers/user.mapper';

import { PodcastEntity } from '../entities/podcast.entity';

export class PodcastMapper {
  static toDomain(raw: PodcastEntity): Podcast {
    const domainEntity = new Podcast();

    if (raw.conversations) {
      domainEntity.conversations = raw.conversations.map((item) =>
        ConversationMapper.toDomain(item),
      );
    } else if (raw.conversations === null) {
      domainEntity.conversations = null;
    }

    if (raw.user) {
      domainEntity.user = UserMapper.toDomain(raw.user);
    }

    domainEntity.content = raw.content;

    domainEntity.status = raw.status;

    domainEntity.title = raw.title;

    domainEntity.id = raw.id;
    domainEntity.createdAt = raw.createdAt;
    domainEntity.updatedAt = raw.updatedAt;

    return domainEntity;
  }

  static toPersistence(domainEntity: Podcast): PodcastEntity {
    const persistenceEntity = new PodcastEntity();
    if (domainEntity.conversations) {
      persistenceEntity.conversations = domainEntity.conversations.map((item) =>
        ConversationMapper.toPersistence(item),
      );
    } else if (domainEntity.conversations === null) {
      persistenceEntity.conversations = null;
    }

    if (domainEntity.user) {
      persistenceEntity.user = UserMapper.toPersistence(domainEntity.user);
    }

    persistenceEntity.content = domainEntity.content;

    persistenceEntity.status = domainEntity.status;

    persistenceEntity.title = domainEntity.title;

    if (domainEntity.id) {
      persistenceEntity.id = domainEntity.id;
    }
    persistenceEntity.createdAt = domainEntity.createdAt;
    persistenceEntity.updatedAt = domainEntity.updatedAt;

    return persistenceEntity;
  }
}
