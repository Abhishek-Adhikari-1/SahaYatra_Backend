import type { Language, ParentRelation } from '../parents.constants.js';
import type { NotificationsDto } from './notifications.dto.js';

export class ParentResponseDto {
  id: string;
  name: string;
  phone: string;
  relation: ParentRelation;
  language: Language;
  appAccess: boolean;
  notifications: Required<NotificationsDto> & { absent: true; atSchool: true };
  children: {
    id: string;
    name: string;
    class: string;
    section: string | null;
  }[];
  createdAt: string;
  updatedAt: string;
}
