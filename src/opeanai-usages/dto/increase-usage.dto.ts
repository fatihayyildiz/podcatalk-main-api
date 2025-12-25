import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsOptional, Min } from 'class-validator';

export class IncreaseUsageDto {
  @ApiProperty({
    description: 'Number of podcasts to add to current count',
    example: 1,
    required: false,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  podcastCount?: number;

  @ApiProperty({
    description: 'Number of conversation tokens to add to current count',
    example: 100,
    required: false,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  conversationTokens?: number;

  @ApiProperty({
    description: 'Number of audio hours to add to current count',
    example: 0.5,
    required: false,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  audioHours?: number;
}
