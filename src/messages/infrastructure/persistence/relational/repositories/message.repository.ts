import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { MessageEntity } from '../entities/message.entity';
import { NullableType } from '../../../../../utils/types/nullable.type';
import { Message } from '../../../../domain/message';
import { MessageRepository } from '../../message.repository';
import { MessageMapper } from '../mappers/message.mapper';
import { IPaginationOptions } from '../../../../../utils/types/pagination-options';
import { User } from '../../../../../users/domain/user';

@Injectable()
export class MessageRelationalRepository implements MessageRepository {
  constructor(
    @InjectRepository(MessageEntity)
    private readonly messageRepository: Repository<MessageEntity>,
  ) {}

  async create(data: Message): Promise<Message> {
    const persistenceModel = MessageMapper.toPersistence(data);
    const newEntity = await this.messageRepository.save(
      this.messageRepository.create(persistenceModel),
    );
    return MessageMapper.toDomain(newEntity);
  }

  async findAllWithPagination({
    paginationOptions,
    requestUser,
  }: {
    paginationOptions: IPaginationOptions;
    requestUser: User;
  }): Promise<Message[]> {
    const entities = await this.messageRepository.find({
      skip: (paginationOptions.page - 1) * paginationOptions.limit,
      ...(requestUser.role?.name !== 'Admin' && {
        where: {
          conversation: { user: { id: Number(requestUser.id) } },
        },
      }),
      take: paginationOptions.limit,
    });

    return entities.map((entity) => MessageMapper.toDomain(entity));
  }

  async findById(
    id: Message['id'],
    requestUser: User,
  ): Promise<NullableType<Message>> {
    const entity = await this.messageRepository.findOne({
      where: {
        id,
        ...(requestUser.role?.name !== 'Admin' && {
          conversation: { user: { id: Number(requestUser.id) } },
        }),
      },
    });

    return entity ? MessageMapper.toDomain(entity) : null;
  }

  async findByIds(ids: Message['id'][]): Promise<Message[]> {
    const entities = await this.messageRepository.find({
      where: { id: In(ids) },
    });

    return entities.map((entity) => MessageMapper.toDomain(entity));
  }

  async update(id: Message['id'], payload: Partial<Message>): Promise<Message> {
    const entity = await this.messageRepository.findOne({
      where: { id },
    });

    if (!entity) {
      throw new Error('Record not found');
    }

    const updatedEntity = await this.messageRepository.save(
      this.messageRepository.create(
        MessageMapper.toPersistence({
          ...MessageMapper.toDomain(entity),
          ...payload,
        }),
      ),
    );

    return MessageMapper.toDomain(updatedEntity);
  }

  async remove(id: Message['id'], requestUser: User): Promise<void> {
    await this.messageRepository.delete({
      id,
      // Admin can delete all conversations
      // User can delete only their conversations
      ...(requestUser.role?.name !== 'Admin' && {
        conversation: { user: { id: Number(requestUser.id) } },
      }),
    });
  }

  async findAllWithConversationId(
    conversationId: string,
    requestUser: User,
  ): Promise<Message[]> {
    const entities = await this.messageRepository.find({
      where: {
        ...(requestUser.role?.name !== 'Admin' && {
          conversation: {
            user: { id: Number(requestUser.id) },
            id: conversationId,
          },
        }),
        ...(requestUser.role?.name === 'Admin' && {
          conversation: { id: conversationId },
        }),
      },
      relations: ['conversation'],
    });

    return entities.map((entity) => MessageMapper.toDomain(entity));
  }
}
