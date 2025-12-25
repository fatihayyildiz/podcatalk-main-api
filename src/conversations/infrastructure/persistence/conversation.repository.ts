import { DeepPartial } from '../../../utils/types/deep-partial.type';
import { NullableType } from '../../../utils/types/nullable.type';
import { IPaginationOptions } from '../../../utils/types/pagination-options';
import { Conversation } from '../../domain/conversation';
import { User } from '../../../users/domain/user';

export abstract class ConversationRepository {
  abstract create(
    data: Omit<Conversation, 'id' | 'createdAt' | 'updatedAt'>,
  ): Promise<Conversation>;

  abstract findAllWithPagination({
    paginationOptions,
    requestUser,
  }: {
    paginationOptions: IPaginationOptions;
    requestUser: User;
  }): Promise<Conversation[]>;

  abstract findById(
    id: Conversation['id'],
    requestUser: User,
  ): Promise<NullableType<Conversation>>;

  abstract findByIds(ids: Conversation['id'][]): Promise<Conversation[]>;

  abstract update(
    id: Conversation['id'],
    payload: DeepPartial<Conversation>,
  ): Promise<Conversation | null>;

  abstract remove(id: Conversation['id'], requestUser: User): Promise<void>;
}
