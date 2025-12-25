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
import { MessagesService } from './messages.service';
import { CreateMessageDto } from './dto/create-message.dto';
import { UpdateMessageDto } from './dto/update-message.dto';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiResponse,
  ApiOkResponse,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { Message } from './domain/message';
import { AuthGuard } from '@nestjs/passport';
import {
  InfinityPaginationResponse,
  InfinityPaginationResponseDto,
} from '../utils/dto/infinity-pagination-response.dto';
import { infinityPagination } from '../utils/infinity-pagination';
import { FindAllMessagesDto } from './dto/find-all-messages.dto';
import { UsageLimitGuard, UsageType } from '../auth/guards/usage-limit.guard';
import { UsageLimit } from '../auth/decorators/usage-limit.decorator';

@ApiTags('Messages')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'))
@Controller({
  path: 'messages',
  version: '1',
})
export class MessagesController {
  constructor(private readonly messagesService: MessagesService) {}

  @UseGuards(AuthGuard('jwt'), UsageLimitGuard)
  @UsageLimit({ type: UsageType.CONVERSATION_TOKENS, amount: 100 }) // Estimated tokens per message
  @Post()
  @ApiCreatedResponse({
    type: Message,
  })
  @ApiResponse({
    status: 422,
    description: 'Unprocessable Entity',
  })
  create(@Request() request, @Body() createMessageDto: CreateMessageDto) {
    return this.messagesService.create(createMessageDto, request.user);
  }

  @Get()
  @ApiOkResponse({
    type: InfinityPaginationResponse(Message),
  })
  async findAll(
    @Request() request,
    @Query() query: FindAllMessagesDto,
  ): Promise<InfinityPaginationResponseDto<Message>> {
    const page = query?.page ?? 1;
    let limit = query?.limit ?? 10;
    if (limit > 50) {
      limit = 50;
    }

    const messages = await this.messagesService.findAllWithPagination({
      paginationOptions: {
        page,
        limit,
        total: 0, // This will be updated by the service
      },
      requestUser: request.user,
    });

    return infinityPagination(messages, {
      page,
      limit,
      total: messages.length,
    });
  }

  @Get('/conversations/:conversationId')
  @ApiParam({
    name: 'conversationId',
    type: String,
    required: true,
  })
  @ApiOkResponse({
    type: [Message],
  })
  async findAllByConversationId(
    @Request() request,
    @Param('conversationId') conversationId: string,
  ): Promise<Message[]> {
    return await this.messagesService.findAllByConversationId({
      conversationId,
      requestUser: request.user,
    });
  }

  @Get(':id')
  @ApiParam({
    name: 'id',
    type: String,
    required: true,
  })
  @ApiOkResponse({
    type: Message,
  })
  findById(@Request() request, @Param('id') id: string) {
    return this.messagesService.findById(id, request.user);
  }

  @Patch(':id')
  @ApiParam({
    name: 'id',
    type: String,
    required: true,
  })
  @ApiOkResponse({
    type: Message,
  })
  @ApiResponse({
    status: 422,
    description: 'Unprocessable Entity',
  })
  update(
    @Request() request,
    @Param('id') id: string,
    @Body() updateMessageDto: UpdateMessageDto,
  ) {
    return this.messagesService.update(id, request.user, updateMessageDto);
  }

  @Delete(':id')
  @ApiParam({
    name: 'id',
    type: String,
    required: true,
  })
  remove(@Param('id') id: string, @Request() request) {
    return this.messagesService.remove(id, request.user);
  }
}
