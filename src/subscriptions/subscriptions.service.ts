import {
  Injectable,
  UnprocessableEntityException,
  HttpStatus,
} from '@nestjs/common';
import { CreateSubscriptionDto } from './dto/create-subscription.dto';
import { UpdateSubscriptionDto } from './dto/update-subscription.dto';
import { SubscriptionRepository } from './infrastructure/persistence/subscription.repository';
import { IPaginationOptions } from '../utils/types/pagination-options';
import { Subscription } from './domain/subscription';
import { User } from '../users/domain/user';

@Injectable()
export class SubscriptionsService {
  constructor(
    // Dependencies here
    private readonly subscriptionRepository: SubscriptionRepository,
  ) {}

  async create(createSubscriptionDto: CreateSubscriptionDto, user: User) {
    // Check if the user has permission to create a subscription
    if (!user || !user.role || user.role.name !== 'Admin') {
      throw new UnprocessableEntityException({
        status: HttpStatus.UNPROCESSABLE_ENTITY,
        errors: {
          user: 'User does not have permission to create a subscription',
        },
      });
    }

    // Do not remove comment below.
    // <creating-property />

    return this.subscriptionRepository.create({
      // Do not remove comment below.
      // <creating-property-payload />
      maxAudioHours: createSubscriptionDto.maxAudioHours,

      maxConversationTokens: createSubscriptionDto.maxConversationTokens,

      maxPodcasts: createSubscriptionDto.maxPodcasts,

      name: createSubscriptionDto.name,
    });
  }

  findAllWithPagination({
    paginationOptions,
  }: {
    paginationOptions: IPaginationOptions;
  }) {
    return this.subscriptionRepository.findAllWithPagination({
      paginationOptions: {
        page: paginationOptions.page,
        limit: paginationOptions.limit,
        total: 0, // This should be set to the total count of records
      },
    });
  }

  findById(id: Subscription['id']) {
    return this.subscriptionRepository.findById(id);
  }

  findByIds(ids: Subscription['id'][]) {
    return this.subscriptionRepository.findByIds(ids);
  }

  async update(
    id: Subscription['id'],
    updateSubscriptionDto: UpdateSubscriptionDto,
    user: User,
  ) {
    // Check if the user has permission to update a subscription
    if (!user || !user.role || user.role.name !== 'Admin') {
      throw new UnprocessableEntityException({
        status: HttpStatus.UNPROCESSABLE_ENTITY,
        errors: {
          user: 'User does not have permission to update a subscription',
        },
      });
    }

    // Do not remove comment below.
    // <updating-property />

    return this.subscriptionRepository.update(id, {
      // Do not remove comment below.
      // <updating-property-payload />
      maxAudioHours: updateSubscriptionDto.maxAudioHours,

      maxConversationTokens: updateSubscriptionDto.maxConversationTokens,

      maxPodcasts: updateSubscriptionDto.maxPodcasts,

      name: updateSubscriptionDto.name,
    });
  }

  remove(id: Subscription['id'], user: User) {
    // Check if the user has permission to remove a subscription
    if (!user || !user.role || user.role.name !== 'Admin') {
      throw new UnprocessableEntityException({
        status: HttpStatus.UNPROCESSABLE_ENTITY,
        errors: {
          user: 'User does not have permission to remove a subscription',
        },
      });
    }

    return this.subscriptionRepository.remove(id);
  }
}
