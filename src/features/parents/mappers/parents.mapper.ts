import { recordMetadata } from '../../../core/infrastructure/mongo/queries.js';
import type { ParentResponseDto } from '../dto/parent-response.dto.js';
import type { Parent } from '../entities/parents.entity.js';

export function toParentResponseDto(
  parent: Parent,
  children: ParentResponseDto['children'] = [],
): ParentResponseDto {
  const { name, phone, relation, language, appAccess } = parent;
  const { started, approaching, arrived, boarded } = parent.notifications;
  return {
    ...recordMetadata(parent),
    name,
    phone,
    relation,
    language,
    appAccess,
    notifications: {
      started,
      approaching,
      arrived,
      boarded,
      absent: true,
      atSchool: true,
    },
    children,
  };
}
