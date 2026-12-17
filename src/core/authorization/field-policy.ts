import type { AuthenticatedUser } from '@nestjs/authentication';
import { ForbiddenException } from '@nestjs/common';

type Role = AuthenticatedUser['role'];
type Grant = Role | 'self';
export type FieldRule = {
  read: readonly Grant[];
  write: readonly Grant[];
};

export function definePolicy(
  ownerRoles: readonly Role[],
  fields: Record<string, FieldRule>,
) {
  function allows(
    actor: AuthenticatedUser,
    ownerId: string | null,
    field: string,
    action: keyof FieldRule,
  ) {
    if (!Object.hasOwn(fields, field)) return false;
    const grants = fields[field][action];
    return (
      grants.includes(actor.role) ||
      (grants.includes('self') &&
        ownerRoles.includes(actor.role) &&
        actor.id === ownerId)
    );
  }

  return {
    readable<T extends object>(
      actor: AuthenticatedUser,
      ownerId: string | null,
      data: T,
    ): Partial<T> {
      return Object.fromEntries(
        Object.entries(data).filter(([key]) =>
          allows(actor, ownerId, key, 'read'),
        ),
      ) as Partial<T>;
    },

    assertWritable(
      actor: AuthenticatedUser,
      ownerId: string | null,
      patch: object,
    ) {
      const forbidden = Object.entries(patch)
        .filter(
          ([key, value]) =>
            value !== undefined && !allows(actor, ownerId, key, 'write'),
        )
        .map(([key]) => key);

      if (forbidden.length) {
        throw new ForbiddenException({
          statusCode: 403,
          message: 'You cannot modify these fields',
          fields: forbidden,
        });
      }
    },
  };
}
