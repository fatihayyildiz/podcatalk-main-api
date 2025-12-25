import { PodcastsService } from '../podcasts/podcasts.service';
import { Podcast } from '../podcasts/domain/podcast';

import { UsersService } from '../users/users.service';
import { User } from '../users/domain/user';

import {
  HttpException,
  HttpStatus,
  UnprocessableEntityException,
} from '@nestjs/common';

import { Injectable } from '@nestjs/common';
import { CreateConversationDto } from './dto/create-conversation.dto';
import { UpdateConversationDto } from './dto/update-conversation.dto';
import { ConversationRepository } from './infrastructure/persistence/conversation.repository';
import { IPaginationOptions } from '../utils/types/pagination-options';
import { Conversation } from './domain/conversation';

@Injectable()
export class ConversationsService {
  constructor(
    private readonly podcastService: PodcastsService,

    private readonly userService: UsersService,

    // Dependencies here
    private readonly conversationRepository: ConversationRepository,
  ) {}

  async create(
    createConversationDto: CreateConversationDto,
    requestUser: User,
  ) {
    // Do not remove comment below.
    // <creating-property />
    const podcastObject = await this.podcastService.findById(
      createConversationDto.podcast.id,
    );
    if (!podcastObject) {
      throw new UnprocessableEntityException({
        status: HttpStatus.UNPROCESSABLE_ENTITY,
        errors: {
          podcast: 'notExists',
        },
      });
    }
    const podcast = podcastObject;

    const podcastIdObject = await this.podcastService.findById(
      createConversationDto.podcast.id,
    );
    if (!podcastIdObject) {
      throw new UnprocessableEntityException({
        status: HttpStatus.UNPROCESSABLE_ENTITY,
        errors: {
          podcastId: 'notExists',
        },
      });
    }

    const userObject = await this.userService.findById(requestUser.id);
    if (!userObject) {
      throw new UnprocessableEntityException({
        status: HttpStatus.UNPROCESSABLE_ENTITY,
        errors: {
          user: 'notExists',
        },
      });
    }
    const user = userObject;

    return this.conversationRepository.create({
      // Do not remove comment below.
      // <creating-property-payload />
      podcast,

      title: createConversationDto.title,

      aiPlatform: createConversationDto.aiPlatform,
      user,
    });
  }

  async findAllWithPagination({
    paginationOptions,
    requestUser,
  }: {
    paginationOptions: IPaginationOptions;
    requestUser: User;
  }) {
    const conversations =
      await this.conversationRepository.findAllWithPagination({
        paginationOptions: {
          page: paginationOptions.page,
          limit: paginationOptions.limit,
          total: 0, // This will be updated by the service
        },
        requestUser,
      });

    if (!conversations || conversations.length === 0) {
      return [];
    }

    return conversations;
  }

  async findById(id: Conversation['id'], requestUser: User) {
    const foundConversation = await this.conversationRepository.findById(
      id,
      requestUser,
    );
    if (!foundConversation) {
      throw new HttpException(
        {
          status: HttpStatus.NOT_FOUND,
          error: 'Conversation not found',
        },
        HttpStatus.NOT_FOUND,
      );
    }
    return foundConversation;
  }

  findByIds(ids: Conversation['id'][]) {
    return this.conversationRepository.findByIds(ids);
  }

  async update(
    id: Conversation['id'],
    updateConversationDto: UpdateConversationDto,
    requestUser: User,
  ) {
    // Do not remove comment below.
    // <updating-property />
    let podcast: Podcast | undefined = undefined;

    if (updateConversationDto.podcast) {
      const podcastObject = await this.podcastService.findById(
        updateConversationDto.podcast.id,
      );
      if (!podcastObject) {
        throw new UnprocessableEntityException({
          status: HttpStatus.UNPROCESSABLE_ENTITY,
          errors: {
            podcast: 'notExists',
          },
        });
      }
      podcast = podcastObject;
    }

    if (updateConversationDto.podcast) {
      const podcastIdObject = await this.podcastService.findById(
        updateConversationDto.podcast.id,
      );
      if (!podcastIdObject) {
        throw new UnprocessableEntityException({
          status: HttpStatus.UNPROCESSABLE_ENTITY,
          errors: {
            podcastId: 'notExists',
          },
        });
      }
      podcast = podcastIdObject;
    }

    let user: User | undefined = undefined;

    if (requestUser) {
      const userObject = await this.userService.findById(requestUser.id);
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

    return this.conversationRepository.update(id, {
      // Do not remove comment below.
      // <updating-property-payload />
      podcast,

      title: updateConversationDto.title,

      aiPlatform: updateConversationDto.aiPlatform,
      user,
    });
  }

  remove(id: Conversation['id'], requestUser: User) {
    return this.conversationRepository.remove(id, requestUser);
  }
}
