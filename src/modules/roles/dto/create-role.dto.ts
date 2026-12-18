import {
  IsArray,
  IsIn,
  IsNotEmpty,
  IsString,
  ArrayUnique,
  Matches,
} from 'class-validator';

import { AVAILABLE_PERMISSIONS } from '../../../common/constants/permissions.js';

export class CreateRoleDto {
  @IsString()
  @IsNotEmpty()
  role_name: string;

  @IsString()
  @IsNotEmpty()
  @Matches(/^[a-z0-9_]+$/)
  slug: string;

  @IsArray()
  @ArrayUnique()
  @IsIn([...AVAILABLE_PERMISSIONS], { each: true })
  permissions: string[];
}