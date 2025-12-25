import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Query,
  Request,
} from '@nestjs/common';
import { OpeanaiUsagesService } from './opeanai-usages.service';
import { CreateOpeanaiUsageDto } from './dto/create-opeanai-usage.dto';
import { UpdateOpeanaiUsageDto } from './dto/update-opeanai-usage.dto';
import { IncreaseUsageDto } from './dto/increase-usage.dto';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { OpeanaiUsage } from './domain/opeanai-usage';
import { AuthGuard } from '@nestjs/passport';
import {
  InfinityPaginationResponse,
  InfinityPaginationResponseDto,
} from '../utils/dto/infinity-pagination-response.dto';
import { infinityPagination } from '../utils/infinity-pagination';
import { FindAllOpeanaiUsagesDto } from './dto/find-all-opeanai-usages.dto';

@ApiTags('OpenAI Usages')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'))
@Controller({
  path: 'opeanai-usages',
  version: '1',
})
export class OpeanaiUsagesController {
  constructor(private readonly opeanaiUsagesService: OpeanaiUsagesService) {}

  @Post()
  @ApiCreatedResponse({
    type: OpeanaiUsage,
  })
  create(
    @Body() createOpeanaiUsageDto: CreateOpeanaiUsageDto,
    @Request() request: any,
  ) {
    // Security: Use authenticated user ID from JWT token instead of user input
    const userId = Number(request.user.id);
    return this.opeanaiUsagesService.create({
      ...createOpeanaiUsageDto,
      userId,
    });
  }

  @Get('me')
  @ApiOkResponse({
    type: OpeanaiUsage,
    description: "Get current user's usage statistics",
  })
  async getMyUsage(@Request() request: any): Promise<OpeanaiUsage> {
    const userId = Number(request.user.id);
    return this.opeanaiUsagesService.getOrCreateUserUsage(userId);
  }

  @Get()
  @ApiOkResponse({
    type: InfinityPaginationResponse(OpeanaiUsage),
  })
  async findAll(
    @Query() query: FindAllOpeanaiUsagesDto,
  ): Promise<InfinityPaginationResponseDto<OpeanaiUsage>> {
    const page = query?.page ?? 1;
    let limit = query?.limit ?? 10;
    if (limit > 50) {
      limit = 50;
    }

    const usages = await this.opeanaiUsagesService.findAllWithPagination({
      paginationOptions: {
        page,
        limit,
        total: 0, // This will be updated by the service
      },
    });

    return infinityPagination(usages, { page, limit, total: usages.length });
  }

  @Get(':id')
  @ApiParam({
    name: 'id',
    type: String,
    required: true,
  })
  @ApiOkResponse({
    type: OpeanaiUsage,
  })
  findById(@Param('id') id: string) {
    return this.opeanaiUsagesService.findById(id);
  }

  @Patch(':id')
  @ApiParam({
    name: 'id',
    type: String,
    required: true,
  })
  @ApiOkResponse({
    type: OpeanaiUsage,
  })
  update(
    @Param('id') id: string,
    @Body() updateOpeanaiUsageDto: UpdateOpeanaiUsageDto,
  ) {
    return this.opeanaiUsagesService.update(id, updateOpeanaiUsageDto);
  }

  @Patch('me/increase')
  @ApiOkResponse({
    type: OpeanaiUsage,
    description:
      "Increase current user's usage values by adding the provided amounts",
  })
  increaseMyUsage(
    @Request() request: any,
    @Body() increaseUsageDto: IncreaseUsageDto,
  ) {
    const userId = Number(request.user.id);
    return this.opeanaiUsagesService.increaseByUserId(userId, increaseUsageDto);
  }

  @Patch(':id/increase')
  @ApiParam({
    name: 'id',
    type: String,
    required: true,
  })
  @ApiOkResponse({
    type: OpeanaiUsage,
    description:
      'Increase usage values by adding the provided amounts to existing values',
  })
  increase(
    @Param('id') id: string,
    @Body() increaseUsageDto: IncreaseUsageDto,
  ) {
    return this.opeanaiUsagesService.increase(id, increaseUsageDto);
  }

  @Delete(':id')
  @ApiParam({
    name: 'id',
    type: String,
    required: true,
  })
  remove(@Param('id') id: string) {
    return this.opeanaiUsagesService.remove(id);
  }
}
