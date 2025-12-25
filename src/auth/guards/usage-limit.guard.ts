import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { OpeanaiUsagesService } from '../../opeanai-usages/opeanai-usages.service';

export enum UsageType {
  PODCAST = 'podcast',
  CONVERSATION_TOKENS = 'conversation_tokens',
  AUDIO_HOURS = 'audio_hours',
}

export interface UsageLimitOptions {
  type: UsageType;
  amount?: number; // For tokens or hours
}

@Injectable()
export class UsageLimitGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private opeanaiUsagesService: OpeanaiUsagesService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const usageLimitOptions = this.reflector.get<UsageLimitOptions>(
      'usageLimit',
      context.getHandler(),
    );

    if (!usageLimitOptions) {
      return true; // No usage limit check required
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user) {
      throw new UnauthorizedException('User not authenticated');
    }

    const userId = user.id;
    const { type, amount = 1 } = usageLimitOptions;

    try {
      let limitCheck;

      switch (type) {
        case UsageType.PODCAST:
          limitCheck =
            await this.opeanaiUsagesService.checkPodcastLimit(userId);
          break;
        case UsageType.CONVERSATION_TOKENS:
          limitCheck =
            await this.opeanaiUsagesService.checkConversationTokenLimit(
              userId,
              amount,
            );
          break;
        case UsageType.AUDIO_HOURS:
          limitCheck = await this.opeanaiUsagesService.checkAudioHourLimit(
            userId,
            amount,
          );
          break;
        default:
          return true;
      }

      if (!limitCheck.allowed) {
        throw new ForbiddenException(
          `Usage limit exceeded. Current: ${limitCheck.current}, Limit: ${limitCheck.limit}. Please upgrade your subscription.`,
        );
      }

      return true;
    } catch (error) {
      if (error instanceof ForbiddenException) {
        throw error;
      }
      throw new ForbiddenException('Unable to check usage limits');
    }
  }
}
