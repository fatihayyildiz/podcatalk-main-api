import { ApiProperty } from '@nestjs/swagger';

import { IsNotEmpty, IsNumber, IsString, IsOptional } from 'class-validator';

export class CreateMessageDto {
  @ApiProperty()
  @IsString()
  @IsOptional()
  finishReason?: string | null;

  @ApiProperty()
  @IsString()
  @IsOptional()
  refusal?: string | null;

  @ApiProperty()
  @IsString()
  @IsOptional()
  aiPlatformResponseType?: string | null;

  @ApiProperty()
  @IsNumber()
  @IsOptional()
  aiPlatformIndex?: number | null;

  @ApiProperty()
  @IsString()
  @IsOptional()
  aiPlatformId?: string | null;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  conversationId: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  model: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  content: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  role: string;
}
