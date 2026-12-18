import { PartialType } from '@nestjs/mapped-types';

import { CreateFamilyDetailsDto } from './create-family-details.dto.js';

export class UpdateFamilyDetailsDto extends PartialType(
  CreateFamilyDetailsDto,
) {}