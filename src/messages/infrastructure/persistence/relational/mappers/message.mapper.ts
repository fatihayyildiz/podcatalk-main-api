import { Message } from '../../../../domain/message';

import { ConversationMapper } from '../../../../../conversations/infrastructure/persistence/relational/mappers/conversation.mapper';

import { MessageEntity } from '../entities/message.entity';

export class MessageMapper {
  static toDomain(raw: MessageEntity): Message {
    const domainEntity = new Message();
    domainEntity.finishReason = raw.finishReason;

    domainEntity.refusal = raw.refusal;

    domainEntity.role = raw.role;

    domainEntity.content = raw.content;

    domainEntity.aiPlatformResponseType = raw.aiPlatformResponseType;

    domainEntity.aiPlatformIndex = raw.aiPlatformIndex;

    domainEntity.aiPlatformId = raw.aiPlatformId;

    domainEntity.model = raw.model;

    if (raw.conversation) {
      domainEntity.conversation = ConversationMapper.toDomain(raw.conversation);
    }

    domainEntity.id = raw.id;
    domainEntity.createdAt = raw.createdAt;
    domainEntity.updatedAt = raw.updatedAt;

    return domainEntity;
  }

  static toPersistence(domainEntity: Message): MessageEntity {
    const persistenceEntity = new MessageEntity();
    persistenceEntity.finishReason = domainEntity.finishReason;

    persistenceEntity.refusal = domainEntity.refusal;

    persistenceEntity.role = domainEntity.role;

    persistenceEntity.content = domainEntity.content;

    persistenceEntity.aiPlatformResponseType =
      domainEntity.aiPlatformResponseType;

    persistenceEntity.aiPlatformIndex = domainEntity.aiPlatformIndex;

    persistenceEntity.aiPlatformId = domainEntity.aiPlatformId;

    persistenceEntity.model = domainEntity.model;

    if (domainEntity.conversation) {
      persistenceEntity.conversation = ConversationMapper.toPersistence(
        domainEntity.conversation,
      );
    }

    if (domainEntity.id) {
      persistenceEntity.id = domainEntity.id;
    }
    persistenceEntity.createdAt = domainEntity.createdAt;
    persistenceEntity.updatedAt = domainEntity.updatedAt;

    return persistenceEntity;
  }
}
