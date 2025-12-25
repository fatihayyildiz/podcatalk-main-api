import { ConversationEntity } from '../../../../../conversations/infrastructure/persistence/relational/entities/conversation.entity';

import { UserEntity } from '../../../../../users/infrastructure/persistence/relational/entities/user.entity';

import {
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
  Column,
  ManyToOne,
  OneToMany,
} from 'typeorm';
import { EntityRelationalHelper } from '../../../../../utils/relational-entity-helper';

export enum PodcastStatus {
  PUBLISHED = 'PUBLISHED',
  DRAFT = 'DRAFT',
  INACTIVE = 'INACTIVE',
  DELETED = 'DELETED',
}

@Entity({
  name: 'podcast',
})
export class PodcastEntity extends EntityRelationalHelper {
  @OneToMany(() => ConversationEntity, (childEntity) => childEntity.podcast, {
    nullable: true,
  })
  conversations?: ConversationEntity[] | null;

  @ManyToOne(() => UserEntity, { nullable: false })
  user: UserEntity;

  @Column({
    nullable: false,
    type: String,
  })
  content: string;

  @Column({
    type: 'enum',
    enum: PodcastStatus,
    default: PodcastStatus.DRAFT,
  })
  status: PodcastStatus;

  @Column({
    nullable: true,
    type: String,
  })
  title?: string | null;

  @PrimaryGeneratedColumn('uuid')
  id: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
