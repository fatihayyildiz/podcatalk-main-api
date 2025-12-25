import { ConversationEntity } from '../../../../../conversations/infrastructure/persistence/relational/entities/conversation.entity';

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
  name: 'message',
})
export class MessageEntity extends EntityRelationalHelper {
  @Column({
    nullable: true,
    type: String,
  })
  finishReason?: string | null;

  @Column({
    nullable: true,
    type: String,
  })
  refusal?: string | null;

  @Column({
    nullable: false,
    type: String,
  })
  role: string;

  @Column({
    nullable: false,
    type: String,
  })
  content: string;

  @Column({
    nullable: true,
    type: String,
  })
  aiPlatformResponseType?: string | null;

  @Column({
    nullable: true,
    type: Number,
  })
  aiPlatformIndex?: number | null;

  @Column({
    nullable: true,
    type: String,
  })
  aiPlatformId?: string | null;

  @Column({
    nullable: false,
    type: String,
  })
  model: string;

  @ManyToOne(() => ConversationEntity, { eager: true, nullable: false })
  conversation: ConversationEntity;

  @PrimaryGeneratedColumn('uuid')
  id: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
