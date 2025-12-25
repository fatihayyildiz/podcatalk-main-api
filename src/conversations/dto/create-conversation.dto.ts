import { PodcastDto } from '../../podcasts/dto/podcast.dto';

import {
  // decorators here
  IsString,
  IsOptional,
  ValidateNested,
  IsNotEmptyObject,
} from 'class-validator';

import {
  // decorators here
  ApiProperty,
} from '@nestjs/swagger';

import {
  // decorators here
  Type,
} from 'class-transformer';

export class CreateConversationDto {
  @ApiProperty({
    required: true,
    type: () => PodcastDto,
  })
  @ValidateNested()
  @Type(() => PodcastDto)
  @IsNotEmptyObject()
  podcast: PodcastDto;

  @ApiProperty({
    required: false,
    type: () => String,
  })
  @IsOptional()
  @IsString()
  title?: string | null;

  @ApiProperty({
    required: true,
    type: () => String,
  })
  @IsString()
  aiPlatform: string;

  // Don't forget to use the class-validator decorators in the DTO properties.
}
