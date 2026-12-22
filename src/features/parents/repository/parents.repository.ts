import {
  STUDENT_MODEL,
  type Student,
} from '../../students/entities/students.entity.js';
import { ConflictException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import type { Model } from 'mongoose';
import {
  contains,
  duplicate,
  paginate,
} from '../../../core/infrastructure/mongo/queries.js';
import type { CreateParentDto } from '../dto/create-parent.dto.js';
import type { UpdateParentDto } from '../dto/update-parent.dto.js';
import type { ListParentsDto } from '../dto/list-parents.dto.js';
import { PARENT_MODEL, type Parent } from '../entities/parents.entity.js';

@Injectable()
export class ParentsRepository {
  constructor(
    @InjectModel(STUDENT_MODEL) private readonly students: Model<Student>,
    @InjectModel(PARENT_MODEL) private readonly parents: Model<Parent>,
  ) {}

  list(schoolId: string, query: ListParentsDto) {
    const { q } = query;
    return paginate(
      this.parents,
      {
        schoolId,
        ...(q && { $or: [{ name: contains(q) }, { phone: contains(q) }] }),
      },
      query,
    );
  }

  findById(schoolId: string, id: string) {
    return this.parents.findOne({ schoolId, _id: id }).exec();
  }

  create(schoolId: string, body: CreateParentDto) {
    return new this.parents(body)
      .set({ schoolId })
      .save()
      .catch(duplicate('Parent phone already in use'));
  }

  update(schoolId: string, id: string, body: UpdateParentDto) {
    const { notifications, ...fields } = body;
    // Update individual switches so simultaneous changes to other switches survive.
    const changes: Record<string, unknown> = { ...fields };
    for (const [key, value] of Object.entries(notifications ?? {})) {
      if (value !== undefined) changes['notifications.' + key] = value;
    }
    return this.parents
      .findOneAndUpdate(
        { schoolId, _id: id },
        { $set: changes },
        { returnDocument: 'after', runValidators: true },
      )
      .exec()
      .catch(duplicate('Parent phone already in use'));
  }

  remove(schoolId: string, id: string) {
    return this.parents.db.transaction(async (session) => {
      const parent = await this.parents.findOneAndDelete(
        { schoolId, _id: id },
        { session },
      );
      if (
        parent &&
        (await this.students
          .exists({ schoolId, parentIds: id })
          .session(session))
      ) {
        throw new ConflictException(
          'Remove this parent from linked students first',
        );
      }
      return parent;
    });
  }

  childrenFor(schoolId: string, parents: Parent[]) {
    return this.students
      .find({ schoolId, parentIds: { $in: parents.map((p) => p._id) } })
      .select('name class section parentIds')
      .exec();
  }
}
