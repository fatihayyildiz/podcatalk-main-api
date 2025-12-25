import {
  // decorators here

  IsString,
  IsNumber,
} from 'class-validator';

import {
  // decorators here
  ApiProperty,
} from '@nestjs/swagger';

export class CreateSubscriptionDto {
  @ApiProperty({
    required: true,
    type: () => Number,
  })
  @IsNumber()
  maxAudioHours: number;

  @ApiProperty({
    required: true,
    type: () => Number,
  })
  @IsNumber()
  maxConversationTokens: number;

  @ApiProperty({
    required: true,
    type: () => Number,
  })
  @IsNumber()
  maxPodcasts: number;

  @ApiProperty({
    required: true,
    type: () => String,
  })
  @IsString()
  name: string;

  // Don't forget to use the class-validator decorators in the DTO properties.
}
