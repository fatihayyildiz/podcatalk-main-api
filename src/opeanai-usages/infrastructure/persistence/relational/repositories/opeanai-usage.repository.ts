import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { OpeanaiUsageEntity } from '../entities/opeanai-usage.entity';
import { NullableType } from '../../../../../utils/types/nullable.type';
import { OpeanaiUsage } from '../../../../domain/opeanai-usage';
import { OpeanaiUsageRepository } from '../../opeanai-usage.repository';
import { OpeanaiUsageMapper } from '../mappers/opeanai-usage.mapper';
import { IPaginationOptions } from '../../../../../utils/types/pagination-options';

@Injectable()
export class OpeanaiUsageRelationalRepository
  implements OpeanaiUsageRepository
{
  constructor(
    @InjectRepository(OpeanaiUsageEntity)
    private readonly opeanaiUsageRepository: Repository<OpeanaiUsageEntity>,
  ) {}

  async create(data: OpeanaiUsage): Promise<OpeanaiUsage> {
    const persistenceModel = OpeanaiUsageMapper.toPersistence(data);
    const newEntity = await this.opeanaiUsageRepository.save(
      this.opeanaiUsageRepository.create(persistenceModel),
    );
    return OpeanaiUsageMapper.toDomain(newEntity);
  }

  async findAllWithPagination({
    paginationOptions,
  }: {
    paginationOptions: IPaginationOptions;
  }): Promise<OpeanaiUsage[]> {
    const entities = await this.opeanaiUsageRepository.find({
      skip: (paginationOptions.page - 1) * paginationOptions.limit,
      take: paginationOptions.limit,
    });

    return entities.map((entity) => OpeanaiUsageMapper.toDomain(entity));
  }

  async findById(id: OpeanaiUsage['id']): Promise<NullableType<OpeanaiUsage>> {
    const entity = await this.opeanaiUsageRepository.findOne({
      where: { id },
    });

    return entity ? OpeanaiUsageMapper.toDomain(entity) : null;
  }

  async findByUserId(userId: number): Promise<NullableType<OpeanaiUsage>> {
    const entity = await this.opeanaiUsageRepository.findOne({
      where: { userId },
      relations: ['user'],
    });

    return entity ? OpeanaiUsageMapper.toDomain(entity) : null;
  }

  async findByIds(ids: OpeanaiUsage['id'][]): Promise<OpeanaiUsage[]> {
    const entities = await this.opeanaiUsageRepository.find({
      where: { id: In(ids) },
    });

    return entities.map((entity) => OpeanaiUsageMapper.toDomain(entity));
  }

  async update(
    id: OpeanaiUsage['id'],
    payload: Partial<OpeanaiUsage>,
  ): Promise<OpeanaiUsage> {
    const entity = await this.opeanaiUsageRepository.findOne({
      where: { id },
    });

    if (!entity) {
      throw new Error('Record not found');
    }

    const updatedEntity = await this.opeanaiUsageRepository.save(
      this.opeanaiUsageRepository.create(
        OpeanaiUsageMapper.toPersistence({
          ...OpeanaiUsageMapper.toDomain(entity),
          ...payload,
        }),
      ),
    );

    return OpeanaiUsageMapper.toDomain(updatedEntity);
  }

  async remove(id: OpeanaiUsage['id']): Promise<void> {
    await this.opeanaiUsageRepository.delete(id);
  }
}
