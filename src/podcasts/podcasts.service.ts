import { ConversationsService } from '../conversations/conversations.service';
import { Conversation } from '../conversations/domain/conversation';

import { UsersService } from '../users/users.service';
import { User } from '../users/domain/user';

import {
  HttpStatus,
  UnprocessableEntityException,
  NotFoundException,
} from '@nestjs/common';

import { Injectable, Inject, forwardRef } from '@nestjs/common';
import { CreatePodcastDto } from './dto/create-podcast.dto';
import { UpdatePodcastDto } from './dto/update-podcast.dto';
import { PodcastRepository } from './infrastructure/persistence/podcast.repository';
import { IPaginationOptions } from '../utils/types/pagination-options';
import { Podcast } from './domain/podcast';
import { PodcastStatus } from './infrastructure/persistence/relational/entities/podcast.entity';
import { OpeanaiUsagesService } from '../opeanai-usages/opeanai-usages.service';

@Injectable()
export class PodcastsService {
  constructor(
    // Dependencies here, order is important
    private readonly podcastRepository: PodcastRepository,
    @Inject(forwardRef(() => ConversationsService))
    private readonly conversationService: ConversationsService,
    private readonly userService: UsersService,
    private readonly opeanaiUsagesService: OpeanaiUsagesService,
  ) {}

  async create(createPodcastDto: CreatePodcastDto, reqUser: User) {
    // Do not remove comment below.
    // <creating-property />
    const userIdObject = await this.userService.findById(reqUser.id);
    if (!userIdObject) {
      throw new UnprocessableEntityException({
        status: HttpStatus.UNPROCESSABLE_ENTITY,
        errors: {
          userId: 'notExists',
        },
      });
    }

    let conversations: Conversation[] | null | undefined = undefined;

    if (createPodcastDto.conversations) {
      const conversationsObjects = await this.conversationService.findByIds(
        createPodcastDto.conversations.map((entity) => entity.id),
      );
      if (
        conversationsObjects.length !== createPodcastDto.conversations.length
      ) {
        throw new UnprocessableEntityException({
          status: HttpStatus.UNPROCESSABLE_ENTITY,
          errors: {
            conversations: 'notExists',
          },
        });
      }
      conversations = conversationsObjects;
    } else if (createPodcastDto.conversations === null) {
      conversations = null;
    }

    const userObject = await this.userService.findById(reqUser.id);
    if (!userObject) {
      throw new UnprocessableEntityException({
        status: HttpStatus.UNPROCESSABLE_ENTITY,
        errors: {
          user: 'notExists',
        },
      });
    }
    const user = userObject;

    const podcast = await this.podcastRepository.create({
      // Do not remove comment below.
      // <creating-property-payload />
      conversations,
      user,
      content: createPodcastDto.content,
      status: PodcastStatus.DRAFT,
      title: createPodcastDto.title,
    });

    // Create a default conversation for the new podcast
    await this.conversationService.create(
      {
        podcast: { id: podcast.id },
        title: 'Default Conversation',
        aiPlatform: 'gpt-4.0-mini',
      },
      user,
    );

    // Increment podcast usage count for the user
    await this.opeanaiUsagesService.incrementPodcastCount(Number(user.id));

    return podcast;
  }

  async findAllWithPagination({
    paginationOptions,
    requestUser,
  }: {
    paginationOptions: IPaginationOptions;
    requestUser: User;
  }) {
    const userObject = await this.userService.findById(requestUser.id);
    if (!userObject) {
      throw new UnprocessableEntityException({
        status: HttpStatus.UNPROCESSABLE_ENTITY,
        errors: {
          user: 'notExists',
        },
      });
    }

    const podcasts = await this.podcastRepository.findAllWithPagination({
      paginationOptions: {
        page: paginationOptions.page,
        limit: paginationOptions.limit,
        total: paginationOptions.total,
      },
      userId: Number(userObject.id),
    });

    return {
      data: podcasts.data,
      total: podcasts.total,
    };
  }

  async findById(id: Podcast['id']) {
    const podcast = await this.podcastRepository.findById(id);
    if (!podcast) {
      throw new NotFoundException({
        status: HttpStatus.NOT_FOUND,
        errors: {
          podcast: 'notExists',
        },
      });
    }
    return podcast;
  }

  findByIds(ids: Podcast['id'][]) {
    return this.podcastRepository.findByIds(ids);
  }

  async update(
    id: Podcast['id'],
    updatePodcastDto: UpdatePodcastDto,
    reqUser: User,
  ) {
    // Do not remove comment below.
    // <updating-property />

    if (reqUser.id) {
      const userIdObject = await this.userService.findById(reqUser.id);
      if (!userIdObject) {
        throw new UnprocessableEntityException({
          status: HttpStatus.UNPROCESSABLE_ENTITY,
          errors: {
            userId: 'notExists',
          },
        });
      }
    }

    let conversations: Conversation[] | null | undefined = undefined;

    if (updatePodcastDto.conversations) {
      const conversationsObjects = await this.conversationService.findByIds(
        updatePodcastDto.conversations.map((entity) => entity.id),
      );
      if (
        conversationsObjects.length !== updatePodcastDto.conversations.length
      ) {
        throw new UnprocessableEntityException({
          status: HttpStatus.UNPROCESSABLE_ENTITY,
          errors: {
            conversations: 'notExists',
          },
        });
      }
      conversations = conversationsObjects;
    } else if (updatePodcastDto.conversations === null) {
      conversations = null;
    }

    let user: User | undefined = undefined;

    if (reqUser.id) {
      const userObject = await this.userService.findById(reqUser.id);
      if (!userObject) {
        throw new UnprocessableEntityException({
          status: HttpStatus.UNPROCESSABLE_ENTITY,
          errors: {
            user: 'notExists',
          },
        });
      }
      user = userObject;
    }

    return this.podcastRepository.update(id, {
      // Do not remove comment below.
      // <updating-property-payload />
      conversations,

      user,

      content: updatePodcastDto.content,

      status: PodcastStatus.DRAFT,

      title: updatePodcastDto.title,
    });
  }

  remove(id: Podcast['id']) {
    // Podcast delete means change status to deleted
    return this.podcastRepository.update(id, { status: PodcastStatus.DELETED });
  }
}
