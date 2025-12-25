import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateOpeanaiUsageDto } from './dto/create-opeanai-usage.dto';
import { UpdateOpeanaiUsageDto } from './dto/update-opeanai-usage.dto';
import { OpeanaiUsageRepository } from './infrastructure/persistence/opeanai-usage.repository';
import { UserRepository } from '../users/infrastructure/persistence/user.repository';
import { IPaginationOptions } from '../utils/types/pagination-options';
import { OpeanaiUsage } from './domain/opeanai-usage';

@Injectable()
export class OpeanaiUsagesService {
  constructor(
    // Dependencies here
    private readonly opeanaiUsageRepository: OpeanaiUsageRepository,
    private readonly userRepository: UserRepository,
  ) {}

  async create(createOpeanaiUsageDto: CreateOpeanaiUsageDto) {
    // Do not remove comment below.
    // <creating-property />

    if (!createOpeanaiUsageDto.userId) {
      throw new Error('User ID is required');
    }

    // Check if usage record already exists for this user
    const existingUsage = await this.findByUserId(createOpeanaiUsageDto.userId);

    if (existingUsage) {
      // Return existing usage record instead of creating a duplicate
      return existingUsage;
    }

    return this.opeanaiUsageRepository.create({
      userId: createOpeanaiUsageDto.userId,
      podcastCount: createOpeanaiUsageDto.podcastCount || 0,
      conversationTokens: createOpeanaiUsageDto.conversationTokens || 0,
      audioHours: createOpeanaiUsageDto.audioHours || 0,
      // Do not remove comment below.
      // <creating-property-payload />
    });
  }

  findAllWithPagination({
    paginationOptions,
  }: {
    paginationOptions: IPaginationOptions;
  }) {
    return this.opeanaiUsageRepository.findAllWithPagination({
      paginationOptions: {
        page: paginationOptions.page,
        limit: paginationOptions.limit,
        total: 0, // This should be set to the total count of records
      },
    });
  }

  findById(id: OpeanaiUsage['id']) {
    return this.opeanaiUsageRepository.findById(id);
  }

  findByIds(ids: OpeanaiUsage['id'][]) {
    return this.opeanaiUsageRepository.findByIds(ids);
  }

  async findByUserId(userId: number): Promise<OpeanaiUsage | null> {
    return this.opeanaiUsageRepository.findByUserId(userId);
  }

  async getOrCreateUserUsage(userId: number): Promise<OpeanaiUsage> {
    let usage = await this.findByUserId(userId);

    if (!usage) {
      // Create new usage record for user
      usage = await this.opeanaiUsageRepository.create({
        userId,
        podcastCount: 0,
        conversationTokens: 0,
        audioHours: 0,
      });
    }

    return usage;
  }

  async increase(
    id: OpeanaiUsage['id'],
    increaseUsageDto: {
      podcastCount?: number;
      conversationTokens?: number;
      audioHours?: number;
    },
  ) {
    // Do not remove comment below.
    // <increasing-property />

    // Get current usage to add to existing values
    const currentUsage = await this.findById(id);
    if (!currentUsage) {
      throw new NotFoundException('Usage record not found');
    }

    return this.opeanaiUsageRepository.update(id, {
      // Do not remove comment below.
      // <increasing-property-payload />
      podcastCount:
        currentUsage.podcastCount + (increaseUsageDto.podcastCount || 0),
      conversationTokens:
        currentUsage.conversationTokens +
        (increaseUsageDto.conversationTokens || 0),
      audioHours: currentUsage.audioHours + (increaseUsageDto.audioHours || 0),
    });
  }

  async increaseByUserId(
    userId: number,
    increments: {
      podcastCount?: number;
      conversationTokens?: number;
      audioHours?: number;
    },
  ): Promise<OpeanaiUsage> {
    const usage = await this.getOrCreateUserUsage(userId);

    const updatedUsage = await this.opeanaiUsageRepository.update(usage.id, {
      podcastCount: usage.podcastCount + (increments.podcastCount || 0),
      conversationTokens:
        usage.conversationTokens + (increments.conversationTokens || 0),
      audioHours: usage.audioHours + (increments.audioHours || 0),
    });

    if (!updatedUsage) {
      throw new NotFoundException('Usage record not found');
    }

    return updatedUsage;
  }

  async checkPodcastLimit(
    userId: number,
  ): Promise<{ allowed: boolean; current: number; limit: number }> {
    const usage = await this.getOrCreateUserUsage(userId);
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const limit = user.subscription?.maxPodcasts || 0;

    return {
      allowed: usage.podcastCount < limit,
      current: usage.podcastCount,
      limit,
    };
  }

  async checkConversationTokenLimit(
    userId: number,
    tokensToAdd: number,
  ): Promise<{ allowed: boolean; current: number; limit: number }> {
    const usage = await this.getOrCreateUserUsage(userId);
    // Beta subscription token limit (1 million)
    const limit = 1000000;

    return {
      allowed: usage.conversationTokens + tokensToAdd <= limit,
      current: usage.conversationTokens,
      limit,
    };
  }

  async checkAudioHourLimit(
    userId: number,
    hoursToAdd: number,
  ): Promise<{ allowed: boolean; current: number; limit: number }> {
    const usage = await this.getOrCreateUserUsage(userId);
    // Beta subscription audio hour limit (1 hour)
    const limit = 1;

    return {
      allowed: usage.audioHours + hoursToAdd <= limit,
      current: usage.audioHours,
      limit,
    };
  }

  async incrementPodcastCount(userId: number): Promise<OpeanaiUsage> {
    const usage = await this.getOrCreateUserUsage(userId);

    const updatedUsage = await this.opeanaiUsageRepository.update(usage.id, {
      podcastCount: usage.podcastCount + 1,
    });

    if (!updatedUsage) {
      throw new NotFoundException('Usage record not found');
    }

    return updatedUsage;
  }

  async incrementConversationTokens(
    userId: number,
    tokens: number,
  ): Promise<OpeanaiUsage> {
    const usage = await this.getOrCreateUserUsage(userId);

    const updatedUsage = await this.opeanaiUsageRepository.update(usage.id, {
      conversationTokens: usage.conversationTokens + tokens,
    });

    if (!updatedUsage) {
      throw new NotFoundException('Usage record not found');
    }

    return updatedUsage;
  }

  async incrementAudioHours(
    userId: number,
    hours: number,
  ): Promise<OpeanaiUsage> {
    const usage = await this.getOrCreateUserUsage(userId);

    const updatedUsage = await this.opeanaiUsageRepository.update(usage.id, {
      audioHours: usage.audioHours + hours,
    });

    if (!updatedUsage) {
      throw new NotFoundException('Usage record not found');
    }

    return updatedUsage;
  }

  async update(
    id: OpeanaiUsage['id'],
    updateOpeanaiUsageDto: UpdateOpeanaiUsageDto,
  ) {
    // Do not remove comment below.
    // <updating-property />

    return this.opeanaiUsageRepository.update(id, {
      // Do not remove comment below.
      // <updating-property-payload />
      ...updateOpeanaiUsageDto,
    });
  }

  remove(id: OpeanaiUsage['id']) {
    return this.opeanaiUsageRepository.remove(id);
  }
}
