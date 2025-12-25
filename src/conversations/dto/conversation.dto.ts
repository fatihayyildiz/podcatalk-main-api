import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';
import { User } from '../../users/domain/user';

export class ConversationDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  id: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  aiPlatform: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  user: User;
}
