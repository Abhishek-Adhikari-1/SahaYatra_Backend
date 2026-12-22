import { Injectable } from '@nestjs/common';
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
    return this.parents.findOneAndDelete({ schoolId, _id: id }).exec();
  }
}
