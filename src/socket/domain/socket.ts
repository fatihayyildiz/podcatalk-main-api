import { Conversation } from '../../conversations/domain/conversation';
import { ApiProperty } from '@nestjs/swagger';

export class SocketMessage {
  @ApiProperty({
    type: () => String,
    nullable: true,
  })
  finishReason?: string | null;

  @ApiProperty({
    type: () => String,
    nullable: true,
  })
  refusal?: string | null;

  @ApiProperty({
    type: () => String,
    nullable: false,
  })
  role: string;

  @ApiProperty({
    type: () => String,
    nullable: false,
  })
  content: string;

  @ApiProperty({
    type: () => String,
    nullable: true,
  })
  aiPlatformResponseType?: string | null;

  @ApiProperty({
    type: () => Number,
    nullable: true,
  })
  aiPlatformIndex?: number | null;

  @ApiProperty({
    type: () => String,
    nullable: true,
  })
  aiPlatformId?: string | null;

  @ApiProperty({
    type: () => String,
    nullable: false,
  })
  model: string;

  @ApiProperty({
    type: () => Conversation,
    nullable: false,
  })
  conversation: Conversation;

  @ApiProperty({
    type: String,
  })
  id: string;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}
