import { Module } from '@nestjs/common';
import { OpeanaiUsagesService } from './opeanai-usages.service';
import { OpeanaiUsagesController } from './opeanai-usages.controller';
import { RelationalOpeanaiUsagePersistenceModule } from './infrastructure/persistence/relational/relational-persistence.module';
import { RelationalUserPersistenceModule } from '../users/infrastructure/persistence/relational/relational-persistence.module';

@Module({
  imports: [
    // import modules, etc.
    RelationalOpeanaiUsagePersistenceModule,
    RelationalUserPersistenceModule,
  ],
  controllers: [OpeanaiUsagesController],
  providers: [OpeanaiUsagesService],
  exports: [OpeanaiUsagesService, RelationalOpeanaiUsagePersistenceModule],
})
export class OpeanaiUsagesModule {}
