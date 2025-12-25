import { ConversationsService } from '../conversations/conversations.service';
import { Conversation } from '../conversations/domain/conversation';
import { User } from '../users/domain/user';

import { HttpStatus, UnprocessableEntityException } from '@nestjs/common';

import { Injectable } from '@nestjs/common';
import { CreateMessageDto } from './dto/create-message.dto';
import { UpdateMessageDto } from './dto/update-message.dto';
import { MessageRepository } from './infrastructure/persistence/message.repository';
import { IPaginationOptions } from '../utils/types/pagination-options';
import { Message } from './domain/message';
import { OpeanaiUsagesService } from '../opeanai-usages/opeanai-usages.service';

@Injectable()
export class MessagesService {
  constructor(
    private readonly conversationService: ConversationsService,
    // Dependencies here
    private readonly messageRepository: MessageRepository,
    private readonly opeanaiUsagesService: OpeanaiUsagesService,
  ) {}

  async create(createMessageDto: CreateMessageDto, requestUser: User) {
    // Do not remove comment below.
    // <creating-property />

    let conversation: Conversation | undefined = undefined;

    if (createMessageDto.conversationId) {
      const conversationObject = await this.conversationService.findById(
        createMessageDto.conversationId,
        requestUser,
      );
      if (!conversationObject) {
        throw new UnprocessableEntityException({
          status: HttpStatus.UNPROCESSABLE_ENTITY,
          errors: {
            conversation: 'notExists',
          },
        });
      }
      conversation = conversationObject;
    }

    // Do not remove logic below.
    // required for null check
    if (!conversation) {
      throw new UnprocessableEntityException({
        status: HttpStatus.UNPROCESSABLE_ENTITY,
        errors: {
          conversation: 'required',
        },
      });
    }

    const message = await this.messageRepository.create({
      // Do not remove comment below.
      // <creating-property-payload />
      finishReason: createMessageDto.finishReason,

      refusal: createMessageDto.refusal,

      role: createMessageDto.role,

      content: createMessageDto.content,

      aiPlatformResponseType: createMessageDto.aiPlatformResponseType,

      aiPlatformIndex: createMessageDto.aiPlatformIndex,

      aiPlatformId: createMessageDto.aiPlatformId,

      model: createMessageDto.model,

      conversation,
    });

    // Estimate tokens used (rough estimation: 1 token ≈ 4 characters)
    const estimatedTokens = Math.ceil(createMessageDto.content.length / 4);

    // Get the user ID from the conversation (messages are tied to conversations, conversations to users)
    if (conversation.user?.id) {
      await this.opeanaiUsagesService.incrementConversationTokens(
        Number(conversation.user.id),
        estimatedTokens,
      );
    }

    return message;
  }

  findAllWithPagination({
    paginationOptions,
    requestUser,
  }: {
    paginationOptions: IPaginationOptions;
    requestUser: User;
  }) {
    return this.messageRepository.findAllWithPagination({
      paginationOptions: {
        page: paginationOptions.page,
        limit: paginationOptions.limit,
        total: 0, // This should be set to the total count of records
      },
      requestUser,
    });
  }

  findById(id: Message['id'], requestUser: User) {
    return this.messageRepository.findById(id, requestUser);
  }

  findByIds(ids: Message['id'][]) {
    return this.messageRepository.findByIds(ids);
  }

  async update(
    id: Message['id'],
    requestUser: User,
    updateMessageDto: UpdateMessageDto,
  ) {
    // Do not remove comment below.
    // <updating-property />

    let conversation: Conversation | undefined = undefined;

    if (updateMessageDto.conversationId) {
      const conversationObject = await this.conversationService.findById(
        updateMessageDto.conversationId,
        requestUser,
      );
      if (!conversationObject) {
        throw new UnprocessableEntityException({
          status: HttpStatus.UNPROCESSABLE_ENTITY,
          errors: {
            conversation: 'notExists',
          },
        });
      }
      conversation = conversationObject;
    }

    if (!conversation) {
      throw new UnprocessableEntityException({
        status: HttpStatus.UNPROCESSABLE_ENTITY,
        errors: {
          conversation: 'required',
        },
      });
    }

    return this.messageRepository.update(id, {
      // Do not remove comment below.
      // <updating-property-payload />
      finishReason: updateMessageDto.finishReason,

      refusal: updateMessageDto.refusal,

      role: updateMessageDto.role,

      content: updateMessageDto.content,

      aiPlatformResponseType: updateMessageDto.aiPlatformResponseType,

      aiPlatformIndex: updateMessageDto.aiPlatformIndex,

      aiPlatformId: updateMessageDto.aiPlatformId,

      model: updateMessageDto.model,

      conversation,
    });
  }

  remove(id: Message['id'], requestUser: User) {
    return this.messageRepository.remove(id, requestUser);
  }

  findAllByConversationId({
    conversationId,
    requestUser,
  }: {
    conversationId: string;
    requestUser: User;
  }) {
    return this.messageRepository.findAllWithConversationId(
      conversationId,
      requestUser,
    );
  }
}
