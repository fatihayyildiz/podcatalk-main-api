import { ApiProperty } from '@nestjs/swagger';
import { IsEmpty, IsNotEmpty, IsNumber, IsString } from 'class-validator';

export class MessageDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  id: string;

  @ApiProperty()
  @IsString()
  @IsEmpty()
  finishReason?: string | null;

  @ApiProperty()
  @IsString()
  @IsEmpty()
  refusal?: string | null;

  @ApiProperty()
  @IsString()
  @IsEmpty()
  aiPlatformResponseType?: string | null;

  @ApiProperty()
  @IsNumber()
  @IsEmpty()
  aiPlatformIndex?: number | null;

  @ApiProperty()
  @IsString()
  @IsEmpty()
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
