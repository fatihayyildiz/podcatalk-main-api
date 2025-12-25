import { OpeanaiUsage } from '../../../../domain/opeanai-usage';
import { OpeanaiUsageEntity } from '../entities/opeanai-usage.entity';
import { UserMapper } from '../../../../../users/infrastructure/persistence/relational/mappers/user.mapper';

export class OpeanaiUsageMapper {
  static toDomain(raw: OpeanaiUsageEntity): OpeanaiUsage {
    const domainEntity = new OpeanaiUsage();
    domainEntity.id = raw.id;
    domainEntity.userId = raw.userId;
    domainEntity.podcastCount = raw.podcastCount;
    domainEntity.conversationTokens = Number(raw.conversationTokens);
    domainEntity.audioHours = Number(raw.audioHours);
    domainEntity.createdAt = raw.createdAt;
    domainEntity.updatedAt = raw.updatedAt;

    if (raw.user) {
      domainEntity.user = UserMapper.toDomain(raw.user);
    }

    return domainEntity;
  }

  static toPersistence(domainEntity: OpeanaiUsage): OpeanaiUsageEntity {
    const persistenceEntity = new OpeanaiUsageEntity();
    if (domainEntity.id) {
      persistenceEntity.id = domainEntity.id;
    }
    persistenceEntity.userId = domainEntity.userId;
    persistenceEntity.podcastCount = domainEntity.podcastCount;
    persistenceEntity.conversationTokens = domainEntity.conversationTokens;
    persistenceEntity.audioHours = domainEntity.audioHours;
    persistenceEntity.createdAt = domainEntity.createdAt;
    persistenceEntity.updatedAt = domainEntity.updatedAt;

    return persistenceEntity;
  }
}
