import { Injectable, UnprocessableEntityException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In, Not } from 'typeorm';
import { PodcastEntity, PodcastStatus } from '../entities/podcast.entity';
import { NullableType } from '../../../../../utils/types/nullable.type';
import { Podcast } from '../../../../domain/podcast';
import { PodcastRepository } from '../../podcast.repository';
import { PodcastMapper } from '../mappers/podcast.mapper';
import { IPaginationOptions } from '../../../../../utils/types/pagination-options';

@Injectable()
export class PodcastRelationalRepository implements PodcastRepository {
  constructor(
    @InjectRepository(PodcastEntity)
    private readonly podcastRepository: Repository<PodcastEntity>,
  ) {}

  async create(data: Podcast): Promise<Podcast> {
    const persistenceModel = PodcastMapper.toPersistence(data);
    const newEntity = await this.podcastRepository.save(
      this.podcastRepository.create(persistenceModel),
    );

    console.log(
      '************************\n\nPodcastRelationalRepository.create',
      { id: newEntity.id },
    );
    return PodcastMapper.toDomain(newEntity);
  }

  async findAllWithPagination({
    paginationOptions,
    userId,
  }: {
    paginationOptions: IPaginationOptions;
    userId: number;
  }): Promise<{ total: number; data: Podcast[] }> {
    const entities = await this.podcastRepository.find({
      where: {
        status: Not(PodcastStatus.DELETED),
        user: { id: Number(userId) },
      },
      skip: (paginationOptions.page - 1) * paginationOptions.limit,
      take: paginationOptions.limit,
    });

    const total = await this.podcastRepository.count({
      where: { status: Not(PodcastStatus.DELETED) },
    });

    console.log(
      '************************\n\nPodcastRelationalRepository.findAllWithPagination',
      {
        page: paginationOptions.page,
        limit: paginationOptions.limit,
        total,
        entitiesCount: entities.length,
      },
    );

    return {
      data: entities.map((entity) => PodcastMapper.toDomain(entity)),
      total,
    };
  }

  async findById(id: Podcast['id']): Promise<NullableType<Podcast>> {
    const entity = await this.podcastRepository.findOne({
      where: { id, status: Not(PodcastStatus.DELETED) },
      relations: ['user', 'conversations'],
    });

    console.log(
      '************************\n\nPodcastRelationalRepository.findById',
      { id, found: !!entity },
    );

    return entity ? PodcastMapper.toDomain(entity) : null;
  }

  async findByIds(ids: Podcast['id'][]): Promise<Podcast[]> {
    if (ids.length === 0) {
      return [];
    }

    const entities = await this.podcastRepository.find({
      where: { id: In(ids), status: Not(PodcastStatus.DELETED) },
    });

    console.log(
      '************************\n\nPodcastRelationalRepository.findByIds',
      { ids, found: entities.length },
    );

    return entities.map((entity) => PodcastMapper.toDomain(entity));
  }

  async update(id: Podcast['id'], payload: Partial<Podcast>): Promise<Podcast> {
    const entity = await this.podcastRepository.findOne({
      where: { id, status: Not(PodcastStatus.DELETED) },
    });

    if (!entity) {
      throw new UnprocessableEntityException({
        status: 422,
        errors: {
          podcast: 'notExists',
        },
      });
    }

    const updatedEntity = await this.podcastRepository.save(
      this.podcastRepository.create(
        PodcastMapper.toPersistence({
          ...PodcastMapper.toDomain(entity),
          ...payload,
        }),
      ),
    );
    console.log(
      '************************\n\nPodcastRelationalRepository.update',
      { id, updated: !!updatedEntity },
    );

    return PodcastMapper.toDomain(updatedEntity);
  }

  async remove(id: Podcast['id']): Promise<void> {
    console.log(
      '************************\n\nPodcastRelationalRepository.remove',
      { id },
    );
    await this.podcastRepository.delete(id);
  }
}
