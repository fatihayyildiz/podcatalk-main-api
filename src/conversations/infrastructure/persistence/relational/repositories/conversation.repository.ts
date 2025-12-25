import {
  Injectable,
  UnprocessableEntityException,
  HttpStatus,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { ConversationEntity } from '../entities/conversation.entity';
import { NullableType } from '../../../../../utils/types/nullable.type';
import { Conversation } from '../../../../domain/conversation';
import { ConversationRepository } from '../../conversation.repository';
import { ConversationMapper } from '../mappers/conversation.mapper';
import { IPaginationOptions } from '../../../../../utils/types/pagination-options';
import { User } from '../../../../../users/domain/user';

@Injectable()
export class ConversationRelationalRepository
  implements ConversationRepository
{
  constructor(
    @InjectRepository(ConversationEntity)
    private readonly conversationRepository: Repository<ConversationEntity>,
  ) {}

  async create(data: Conversation): Promise<Conversation> {
    const persistenceModel = ConversationMapper.toPersistence(data);
    const newEntity = await this.conversationRepository.save(
      this.conversationRepository.create(persistenceModel),
    );
    return ConversationMapper.toDomain(newEntity);
  }

  async findAllWithPagination({
    paginationOptions,
    requestUser,
  }: {
    paginationOptions: IPaginationOptions;
    requestUser: User;
  }): Promise<Conversation[]> {
    const entities = await this.conversationRepository.find({
      skip: (paginationOptions.page - 1) * paginationOptions.limit,
      // Admin can see all conversations
      // User can see only their conversations
      ...(requestUser.role?.name !== 'Admin' && {
        where: {
          user: { id: Number(requestUser.id) },
        },
      }),
      relations: ['user', 'podcast'],
      take: paginationOptions.limit,
    });

    return entities.map((entity) => ConversationMapper.toDomain(entity));
  }

  async findById(
    id: Conversation['id'],
    requestUser: User,
  ): Promise<NullableType<Conversation>> {
    const entity = await this.conversationRepository.findOne({
      where: {
        id,
        ...(requestUser.role?.name !== 'Admin' && {
          user: { id: Number(requestUser.id) },
        }),
      },
    });

    return entity ? ConversationMapper.toDomain(entity) : null;
  }

  async findByIds(ids: Conversation['id'][]): Promise<Conversation[]> {
    const entities = await this.conversationRepository.find({
      where: { id: In(ids) },
    });

    return entities.map((entity) => ConversationMapper.toDomain(entity));
  }

  async update(
    id: Conversation['id'],
    payload: Partial<Conversation>,
  ): Promise<Conversation> {
    const entity = await this.conversationRepository.findOne({
      where: {
        id,
        ...(payload.user?.role?.name !== 'Admin' && {
          user: { id: Number(payload?.user?.id) },
        }),
      },
    });

    if (!entity) {
      throw new UnprocessableEntityException({
        status: HttpStatus.UNPROCESSABLE_ENTITY,
        errors: {
          conversation: 'notExists',
        },
      });
    }

    // request.user can be Admin, we need to set the user from the entity
    // to avoid changing the user of the conversation
    payload.user = entity.user;

    const updatedEntity = await this.conversationRepository.save(
      this.conversationRepository.create(
        ConversationMapper.toPersistence({
          ...ConversationMapper.toDomain(entity),
          ...payload,
        }),
      ),
    );

    return ConversationMapper.toDomain(updatedEntity);
  }

  async remove(id: Conversation['id'], requestUser: User): Promise<void> {
    const entity = await this.conversationRepository.findOne({
      where: {
        id,
        ...(requestUser?.role?.name !== 'Admin' && {
          user: { id: Number(requestUser?.id) },
        }),
      },
    });

    if (!entity) {
      throw new UnprocessableEntityException({
        status: HttpStatus.UNPROCESSABLE_ENTITY,
        errors: {
          conversation: 'notExists',
        },
      });
    }

    await this.conversationRepository.delete(id);
  }
}
