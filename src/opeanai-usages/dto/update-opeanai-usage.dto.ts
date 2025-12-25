// Don't forget to use the class-validator decorators in the DTO properties.
// import { Allow } from 'class-validator';

import { PartialType } from '@nestjs/swagger';
import { CreateOpeanaiUsageDto } from './create-opeanai-usage.dto';

export class UpdateOpeanaiUsageDto extends PartialType(CreateOpeanaiUsageDto) {}
