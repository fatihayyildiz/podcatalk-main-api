import { FileEntity } from '../../../../../files/infrastructure/persistence/relational/entities/file.entity';
import { SubscriptionMapper } from '../../../../../subscriptions/infrastructure/persistence/relational/mappers/subscription.mapper';

import { PodcastMapper } from '../../../../../podcasts/infrastructure/persistence/relational/mappers/podcast.mapper';
import { SubscriptionEntity } from '../../../../../subscriptions/infrastructure/persistence/relational/entities/subscription.entity';

import { FileMapper } from '../../../../../files/infrastructure/persistence/relational/mappers/file.mapper';
import { RoleEntity } from '../../../../../roles/infrastructure/persistence/relational/entities/role.entity';
import { StatusEntity } from '../../../../../statuses/infrastructure/persistence/relational/entities/status.entity';
import { User } from '../../../../domain/user';
import { UserEntity } from '../entities/user.entity';

export class UserMapper {
  static toDomain(raw: UserEntity): User {
    const domainEntity = new User();
    if (raw.subscription) {
      domainEntity.subscription = SubscriptionMapper.toDomain(raw.subscription);
    }

    if (raw.podcasts) {
      domainEntity.podcasts = raw.podcasts.map((item) =>
        PodcastMapper.toDomain(item),
      );
    }

    domainEntity.id = raw.id;
    domainEntity.email = raw.email;
    domainEntity.password = raw.password;
    domainEntity.provider = raw.provider;
    domainEntity.socialId = raw.socialId;
    domainEntity.firstName = raw.firstName;
    domainEntity.lastName = raw.lastName;
    if (raw.photo) {
      domainEntity.photo = FileMapper.toDomain(raw.photo);
    }
    domainEntity.role = raw.role;
    domainEntity.status = raw.status;
    domainEntity.createdAt = raw.createdAt;
    domainEntity.updatedAt = raw.updatedAt;
    domainEntity.deletedAt = raw.deletedAt;
    if (raw.subscription) {
      domainEntity.subscription = raw.subscription;
    }
    return domainEntity;
  }

  static toPersistence(domainEntity: User): UserEntity {
    let role: RoleEntity | undefined = undefined;

    if (domainEntity.role) {
      role = new RoleEntity();
      role.id = Number(domainEntity.role.id);
    }

    let photo: FileEntity | undefined | null = undefined;

    if (domainEntity.photo) {
      photo = new FileEntity();
      photo.id = domainEntity.photo.id;
      photo.path = domainEntity.photo.path;
    } else if (domainEntity.photo === null) {
      photo = null;
    }

    let status: StatusEntity | undefined = undefined;

    if (domainEntity.status) {
      status = new StatusEntity();
      status.id = Number(domainEntity.status.id);
    }

    const persistenceEntity = new UserEntity();
    if (domainEntity.subscription) {
      persistenceEntity.subscription = SubscriptionMapper.toPersistence(
        domainEntity.subscription,
      );
    }

    if (domainEntity.podcasts) {
      persistenceEntity.podcasts = domainEntity.podcasts.map((item) =>
        PodcastMapper.toPersistence(item),
      );
    }

    if (domainEntity.id && typeof domainEntity.id === 'number') {
      persistenceEntity.id = domainEntity.id;
    }
    persistenceEntity.email = domainEntity.email;
    persistenceEntity.password = domainEntity.password;
    persistenceEntity.provider = domainEntity.provider;
    persistenceEntity.socialId = domainEntity.socialId;
    persistenceEntity.firstName = domainEntity.firstName;
    persistenceEntity.lastName = domainEntity.lastName;
    persistenceEntity.photo = photo;
    persistenceEntity.role = role;
    persistenceEntity.status = status;
    persistenceEntity.createdAt = domainEntity.createdAt;
    persistenceEntity.updatedAt = domainEntity.updatedAt;
    persistenceEntity.deletedAt = domainEntity.deletedAt;
    if (domainEntity.subscription) {
      const subscription = new SubscriptionEntity();
      subscription.id = domainEntity.subscription.id;
      persistenceEntity.subscription = subscription;
    }
    return persistenceEntity;
  }
}
