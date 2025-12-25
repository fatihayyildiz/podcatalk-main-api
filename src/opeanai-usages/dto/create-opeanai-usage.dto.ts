import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsOptional, Min } from 'class-validator';

export class CreateOpeanaiUsageDto {
  @ApiProperty({
    description: 'User ID (automatically set from JWT token)',
    example: 1,
    required: false,
  })
  @IsOptional()
  @IsNumber()
  userId?: number;

  @ApiProperty({
    description: 'Number of podcasts created',
    example: 0,
    required: false,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  podcastCount?: number;

  @ApiProperty({
    description: 'Total conversation tokens used',
    example: 0,
    required: false,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  conversationTokens?: number;

  @ApiProperty({
    description: 'Total audio hours generated',
    example: 0.0,
    required: false,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  audioHours?: number;
}
