import { Module } from '@nestjs/common';
import { OpeanaiUsageRepository } from '../opeanai-usage.repository';
import { OpeanaiUsageRelationalRepository } from './repositories/opeanai-usage.repository';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OpeanaiUsageEntity } from './entities/opeanai-usage.entity';

@Module({
  imports: [TypeOrmModule.forFeature([OpeanaiUsageEntity])],
  providers: [
    {
      provide: OpeanaiUsageRepository,
      useClass: OpeanaiUsageRelationalRepository,
    },
  ],
  exports: [OpeanaiUsageRepository],
})
export class RelationalOpeanaiUsagePersistenceModule {}
