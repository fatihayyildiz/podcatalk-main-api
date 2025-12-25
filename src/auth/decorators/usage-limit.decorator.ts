import { SetMetadata } from '@nestjs/common';
import { UsageLimitOptions } from '../guards/usage-limit.guard';

export const USAGE_LIMIT_KEY = 'usageLimit';
export const UsageLimit = (options: UsageLimitOptions) =>
  SetMetadata(USAGE_LIMIT_KEY, options);
