import { ApiProperty } from '@nestjs/swagger';

export class Subscription {
  @ApiProperty({
    type: () => Number,
    nullable: false,
  })
  maxAudioHours: number;

  @ApiProperty({
    type: () => Number,
    nullable: false,
  })
  maxConversationTokens: number;

  @ApiProperty({
    type: () => Number,
    nullable: false,
  })
  maxPodcasts: number;

  @ApiProperty({
    type: () => String,
    nullable: false,
  })
  name: string;

  @ApiProperty({
    type: String,
  })
  id: string;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}
