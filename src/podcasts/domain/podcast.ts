import { Conversation } from '../../conversations/domain/conversation';
import { User } from '../../users/domain/user';
import { ApiProperty } from '@nestjs/swagger';
import { PodcastStatus } from '../infrastructure/persistence/relational/entities/podcast.entity';
import { IsEnum } from 'class-validator';

export class Podcast {
  @ApiProperty({
    type: () => [Conversation],
    nullable: true,
  })
  conversations?: Conversation[] | null;

  @ApiProperty({
    type: () => User,
    nullable: false,
  })
  user: User;

  @ApiProperty({
    type: () => String,
    nullable: false,
  })
  content: string;

  @IsEnum(PodcastStatus)
  @ApiProperty({
    enum: PodcastStatus,
    description: 'Status of the podcast',
    default: PodcastStatus.DRAFT,
    required: true,
  })
  status: PodcastStatus;

  @ApiProperty({
    type: () => String,
    nullable: true,
  })
  title?: string | null;

  @ApiProperty({
    type: String,
  })
  id: string;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}
