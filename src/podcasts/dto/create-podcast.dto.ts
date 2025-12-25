import { ConversationDto } from '../../conversations/dto/conversation.dto';

import {
  // decorators here
  IsString,
  IsOptional,
  ValidateNested,
  IsArray,
} from 'class-validator';

import {
  // decorators here
  ApiProperty,
} from '@nestjs/swagger';

import {
  // decorators here
  Type,
} from 'class-transformer';

export class CreatePodcastDto {
  @ApiProperty({
    required: false,
    type: () => [ConversationDto],
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => ConversationDto)
  @IsArray()
  conversations?: ConversationDto[] | null;

  @ApiProperty({
    required: true,
    type: () => String,
  })
  @IsString()
  content: string;

  @ApiProperty({
    required: false,
    type: () => String,
  })
  @IsOptional()
  @IsString()
  title?: string | null;

  // Don't forget to use the class-validator decorators in the DTO properties.
}
