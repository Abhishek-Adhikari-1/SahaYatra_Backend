import { recordMetadata } from '../../../core/infrastructure/mongo/queries.js';
import type { StudentResponseDto } from '../dto/student-response.dto.js';
import type { Student } from '../entities/students.entity.js';
import type { Parent } from '../../parents/entities/parents.entity.js';

export function toStudentResponseDto(
  student: Student,
  parents: ReadonlyMap<string, Parent>,
): StudentResponseDto {
  const { name, section, rollNumber, status } = student;
  return {
    ...recordMetadata(student),
    name,
    class: student.class,
    section,
    rollNumber,
    status,
    parents: student.parentIds.flatMap((parentId) => {
      const id = parentId.toHexString();
      const parent = parents.get(id);
      return parent ? [{ id, name: parent.name, phone: parent.phone }] : [];
    }),
  };
}
