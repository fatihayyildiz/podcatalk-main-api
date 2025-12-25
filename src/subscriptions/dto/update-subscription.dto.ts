import { IsString, IsInt, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateSubscriptionDto {
  @ApiProperty({
    type: String,
    description: 'Unique identifier for the subscription',
    required: true,
  })
  @IsString()
  id: string;
  @ApiProperty({
    type: String,
    description: 'Name of the subscription',
    required: true,
  })
  @IsString()
  name: string;
  @ApiProperty({
    type: Number,
    description: 'Maximum number of podcasts allowed in the subscription',
    required: true,
  })
  @IsInt()
  @Min(0)
  maxPodcasts: number;

  @ApiProperty({
    type: Number,
    description:
      'Maximum number of conversation tokens allowed in the subscription',
    required: true,
  })
  @IsInt()
  @Min(0)
  maxConversationTokens: number;

  @ApiProperty({
    type: Number,
    description: 'Maximum number of audio hours allowed in the subscription',
    required: true,
  })
  @IsInt()
  @Min(0)
  maxAudioHours: number;
}
