import { Module } from '@nestjs/common';
import { PodcastRepository } from '../podcast.repository';
import { PodcastRelationalRepository } from './repositories/podcast.repository';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PodcastEntity } from './entities/podcast.entity';

@Module({
  imports: [TypeOrmModule.forFeature([PodcastEntity])],
  providers: [
    {
      provide: PodcastRepository,
      useClass: PodcastRelationalRepository,
    },
  ],
  exports: [PodcastRepository],
})
export class RelationalPodcastPersistenceModule {}
