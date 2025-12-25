import { Podcast } from '../../podcasts/domain/podcast';
import { User } from '../../users/domain/user';
import { ApiProperty } from '@nestjs/swagger';

export class Conversation {
  @ApiProperty({
    type: () => Podcast,
    nullable: false,
  })
  podcast: Podcast;

  @ApiProperty({
    type: () => String,
    nullable: true,
  })
  title?: string | null;

  @ApiProperty({
    type: () => String,
    nullable: false,
  })
  aiPlatform: string;

  @ApiProperty({
    type: () => User,
    nullable: false,
  })
  user: User;

  @ApiProperty({
    type: String,
  })
  id: string;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}
