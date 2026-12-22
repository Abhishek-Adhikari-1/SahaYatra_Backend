import {
  PARENT_MODEL,
  type Parent,
} from '../../parents/entities/parents.entity.js';
import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import type { ClientSession, Model } from 'mongoose';
import {
  contains,
  paginate,
} from '../../../core/infrastructure/mongo/queries.js';
import type { CreateStudentDto } from '../dto/create-student.dto.js';
import type { UpdateStudentDto } from '../dto/update-student.dto.js';
import type { ListStudentsDto } from '../dto/list-students.dto.js';
import { STUDENT_MODEL, type Student } from '../entities/students.entity.js';

@Injectable()
export class StudentsRepository {
  constructor(
    @InjectModel(PARENT_MODEL) private readonly parents: Model<Parent>,
    @InjectModel(STUDENT_MODEL) private readonly students: Model<Student>,
  ) {}

  list(schoolId: string, query: ListStudentsDto) {
    const { q, status, section, class: className, ids, parentId } = query;
    return paginate(
      this.students,
      {
        schoolId,
        ...(q && { name: contains(q) }),
        ...(status && { status }),
        ...(section && { section }),
        ...(className && { class: className }),
        ...(ids && { _id: { $in: ids } }),
        ...(parentId && { parentIds: parentId }),
      },
      query,
    );
  }

  classes(schoolId: string) {
    return this.students.distinct('class', { schoolId }).exec();
  }

  findById(schoolId: string, id: string) {
    return this.students.findOne({ schoolId, _id: id }).exec();
  }

  parentsFor(schoolId: string, students: Student[]) {
    const ids = students.flatMap((student) => student.parentIds);
    return this.parents
      .find({ schoolId, _id: { $in: ids } })
      .select('name phone')
      .exec();
  }

  create(schoolId: string, body: CreateStudentDto) {
    return this.students.db.transaction(async (session) => {
      await this.lockParents(schoolId, body.parentIds, session);
      return new this.students(body).set({ schoolId }).save({ session });
    });
  }

  update(schoolId: string, id: string, body: UpdateStudentDto) {
    return this.students.db.transaction(async (session) => {
      if (body.parentIds)
        await this.lockParents(schoolId, body.parentIds, session);
      return this.students
        .findOneAndUpdate(
          { schoolId, _id: id },
          { $set: body },
          { session, returnDocument: 'after', runValidators: true },
        )
        .exec();
    });
  }

  remove(schoolId: string, id: string) {
    return this.students.findOneAndDelete({ schoolId, _id: id }).exec();
  }

  // A concurrent parent deletion must conflict with the student write.
  private async lockParents(
    schoolId: string,
    ids: string[],
    session: ClientSession,
  ) {
    const result = await this.parents.updateMany(
      { schoolId, _id: { $in: ids } },
      { $inc: { linkVersion: 1 } },
      { session, timestamps: false },
    );
    if (result.matchedCount !== ids.length)
      throw new BadRequestException('Every parent must belong to this school');
  }
}
