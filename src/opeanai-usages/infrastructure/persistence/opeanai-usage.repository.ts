import { DeepPartial } from '../../../utils/types/deep-partial.type';
import { NullableType } from '../../../utils/types/nullable.type';
import { IPaginationOptions } from '../../../utils/types/pagination-options';
import { OpeanaiUsage } from '../../domain/opeanai-usage';

export abstract class OpeanaiUsageRepository {
  abstract create(
    data: Omit<OpeanaiUsage, 'id' | 'createdAt' | 'updatedAt'>,
  ): Promise<OpeanaiUsage>;

  abstract findAllWithPagination({
    paginationOptions,
  }: {
    paginationOptions: IPaginationOptions;
  }): Promise<OpeanaiUsage[]>;

  abstract findById(
    id: OpeanaiUsage['id'],
  ): Promise<NullableType<OpeanaiUsage>>;

  abstract findByUserId(userId: number): Promise<NullableType<OpeanaiUsage>>;

  abstract findByIds(ids: OpeanaiUsage['id'][]): Promise<OpeanaiUsage[]>;

  abstract update(
    id: OpeanaiUsage['id'],
    payload: DeepPartial<OpeanaiUsage>,
  ): Promise<OpeanaiUsage | null>;

  abstract remove(id: OpeanaiUsage['id']): Promise<void>;
}
