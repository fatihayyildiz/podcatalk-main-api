import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class PodcastDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  id: string;
}
