import { DeepPartial } from '../../../utils/types/deep-partial.type';
import { NullableType } from '../../../utils/types/nullable.type';
import { IPaginationOptions } from '../../../utils/types/pagination-options';
import { Podcast } from '../../domain/podcast';

export abstract class PodcastRepository {
  abstract create(
    data: Omit<Podcast, 'id' | 'createdAt' | 'updatedAt'>,
  ): Promise<Podcast>;

  abstract findAllWithPagination({
    paginationOptions,
    userId,
  }: {
    paginationOptions: IPaginationOptions;
    userId: number;
  }): Promise<{ total: number; data: Podcast[] }>;

  abstract findById(id: Podcast['id']): Promise<NullableType<Podcast>>;

  abstract findByIds(ids: Podcast['id'][]): Promise<Podcast[]>;

  abstract update(
    id: Podcast['id'],
    payload: DeepPartial<Podcast>,
  ): Promise<Podcast | null>;

  abstract remove(id: Podcast['id']): Promise<void>;
}
