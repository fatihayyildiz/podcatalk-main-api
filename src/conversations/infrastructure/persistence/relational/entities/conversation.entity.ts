import { PodcastEntity } from '../../../../../podcasts/infrastructure/persistence/relational/entities/podcast.entity';

import { UserEntity } from '../../../../../users/infrastructure/persistence/relational/entities/user.entity';

import {
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
  ManyToOne,
  Column,
} from 'typeorm';
import { EntityRelationalHelper } from '../../../../../utils/relational-entity-helper';

@Entity({
  name: 'conversation',
})
export class ConversationEntity extends EntityRelationalHelper {
  @ManyToOne(() => PodcastEntity, { nullable: false })
  podcast: PodcastEntity;

  @Column({
    nullable: true,
    type: String,
  })
  title?: string | null;

  @Column({
    nullable: false,
    type: String,
  })
  aiPlatform: string;

  @ManyToOne(() => UserEntity, { eager: true, nullable: false })
  user: UserEntity;

  @PrimaryGeneratedColumn('uuid')
  id: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
