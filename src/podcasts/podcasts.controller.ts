import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Request,
  Query,
} from '@nestjs/common';
import { PodcastsService } from './podcasts.service';
import { CreatePodcastDto } from './dto/create-podcast.dto';
import { UpdatePodcastDto } from './dto/update-podcast.dto';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { Podcast } from './domain/podcast';
import { AuthGuard } from '@nestjs/passport';
import {
  InfinityPaginationResponse,
  InfinityPaginationResponseDto,
} from '../utils/dto/infinity-pagination-response.dto';
import { infinityPagination } from '../utils/infinity-pagination';
import { FindAllPodcastsDto } from './dto/find-all-podcasts.dto';
import { AnonymousAuthGuard } from '../auth/guards/anonymous-auth.guard';
import { UsageLimitGuard, UsageType } from '../auth/guards/usage-limit.guard';
import { UsageLimit } from '../auth/decorators/usage-limit.decorator';

@ApiTags('Podcasts')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'))
@Controller({
  path: 'podcasts',
  version: '1',
})
export class PodcastsController {
  constructor(private readonly podcastsService: PodcastsService) {}

  @UseGuards(AuthGuard('jwt'), UsageLimitGuard)
  @UsageLimit({ type: UsageType.PODCAST })
  @Post()
  @ApiCreatedResponse({
    type: Podcast,
  })
  create(@Body() createPodcastDto: CreatePodcastDto, @Request() request: any) {
    return this.podcastsService.create(createPodcastDto, request.user);
  }

  @Get()
  @ApiOkResponse({
    type: InfinityPaginationResponse(Podcast),
  })
  async findAll(
    @Request() request,
    @Query() query: FindAllPodcastsDto,
  ): Promise<InfinityPaginationResponseDto<Podcast>> {
    const page = query?.page ?? 1;
    let limit = query?.limit ?? 10;
    if (limit > 50) {
      limit = 50;
    }

    const podcasts = await this.podcastsService.findAllWithPagination({
      paginationOptions: {
        page,
        limit,
        total: 0,
      },
      requestUser: request.user,
    });

    console.log('Podcasts found:', podcasts.total);

    return infinityPagination(podcasts.data, {
      page,
      limit,
      total: podcasts.total,
    });
  }

  @UseGuards(AnonymousAuthGuard)
  @Get(':id')
  @ApiParam({
    name: 'id',
    type: String,
    required: true,
  })
  @ApiOkResponse({
    type: Podcast,
  })
  findById(@Param('id') id: string) {
    return this.podcastsService.findById(id);
  }

  @UseGuards(AuthGuard('jwt'))
  @Patch(':id')
  @ApiParam({
    name: 'id',
    type: String,
    required: true,
  })
  @ApiOkResponse({
    type: Podcast,
  })
  update(
    @Param('id') id: string,
    @Body() updatePodcastDto: UpdatePodcastDto,
    @Request() request: any,
  ) {
    return this.podcastsService.update(id, updatePodcastDto, request.user);
  }

  @UseGuards(AuthGuard('jwt'))
  @Delete(':id')
  @ApiParam({
    name: 'id',
    type: String,
    required: true,
  })
  remove(@Param('id') id: string) {
    return this.podcastsService.remove(id);
  }
}
