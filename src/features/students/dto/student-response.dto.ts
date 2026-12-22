import type { StudentStatus } from '../students.constants.js';
export class StudentResponseDto {
  id: string;
  name: string;
  class: string;
  section: string | null;
  rollNumber: string | null;
  status: StudentStatus;
  parents: { id: string; name: string; phone: string }[];
  createdAt: string;
  updatedAt: string;
}
