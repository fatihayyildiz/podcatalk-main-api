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
import { SubscriptionsService } from './subscriptions.service';
import { CreateSubscriptionDto } from './dto/create-subscription.dto';
import { UpdateSubscriptionDto } from './dto/update-subscription.dto';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { Subscription } from './domain/subscription';
import { AuthGuard } from '@nestjs/passport';
import {
  InfinityPaginationResponse,
  InfinityPaginationResponseDto,
} from '../utils/dto/infinity-pagination-response.dto';
import { infinityPagination } from '../utils/infinity-pagination';
import { FindAllSubscriptionsDto } from './dto/find-all-subscriptions.dto';
import { User } from '../users/domain/user';

@ApiTags('Subscriptions')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'))
@Controller({
  path: 'subscriptions',
  version: '1',
})
export class SubscriptionsController {
  constructor(private readonly subscriptionsService: SubscriptionsService) {}

  @Post()
  @ApiCreatedResponse({
    type: Subscription,
  })
  create(
    @Request() request,
    @Body() createSubscriptionDto: CreateSubscriptionDto,
  ) {
    // Get user from request context
    const user = request.user as User;
    return this.subscriptionsService.create(createSubscriptionDto, user);
  }

  @Get()
  @ApiOkResponse({
    type: InfinityPaginationResponse(Subscription),
  })
  async findAll(
    @Query() query: FindAllSubscriptionsDto,
  ): Promise<InfinityPaginationResponseDto<Subscription>> {
    const page = query?.page ?? 1;
    let limit = query?.limit ?? 10;
    if (limit > 50) {
      limit = 50;
    }

    const subscriptions = await this.subscriptionsService.findAllWithPagination(
      {
        paginationOptions: {
          page,
          limit,
          total: 0, // This will be updated by the service
        },
      },
    );

    return infinityPagination(subscriptions, {
      page,
      limit,
      total: subscriptions.length,
    });
  }

  @Get(':id')
  @ApiParam({
    name: 'id',
    type: String,
    required: true,
  })
  @ApiOkResponse({
    type: Subscription,
  })
  findById(@Param('id') id: string) {
    return this.subscriptionsService.findById(id);
  }

  @Patch(':id')
  @ApiParam({
    name: 'id',
    type: String,
    required: true,
  })
  @ApiOkResponse({
    type: Subscription,
  })
  update(
    @Param('id') id: string,
    @Body() updateSubscriptionDto: UpdateSubscriptionDto,
    @Request() request,
  ) {
    const user = request.user as User;
    return this.subscriptionsService.update(id, updateSubscriptionDto, user);
  }

  @Delete(':id')
  @ApiParam({
    name: 'id',
    type: String,
    required: true,
  })
  remove(@Param('id') id: string, @Request() request) {
    const user = request.user as User;
    return this.subscriptionsService.remove(id, user);
  }
}
