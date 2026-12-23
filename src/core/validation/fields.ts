import { applyDecorators } from '@nestjs/common';
import { Transform } from 'class-transformer';
import { IsString, Matches, MaxLength, ValidateBy } from 'class-validator';

export function TransformString(
  transform: (value: string) => string | number | boolean | null,
) {
  return Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? transform(value) : value,
  );
}

export function TransformInteger() {
  return TransformString((value) =>
    /^\d+$/.test(value) ? Number(value) : value,
  );
}

export function TransformBoolean() {
  return TransformString((value) => {
    if (value === 'true') return true;
    if (value === 'false') return false;
    return value;
  });
}

export function TransformNull() {
  return TransformString((value) => (value === 'null' ? null : value));
}

// Count Unicode code points, including variation selectors, as before.
export function CodePointLength(min: number, max: number) {
  return ValidateBy({
    name: 'codePointLength',
    validator: {
      validate(value: unknown) {
        if (typeof value !== 'string') return false;
        const length = Array.from(value).length;
        return length >= min && length <= max;
      },
      defaultMessage: () =>
        `$property must contain between ${min} and ${max} characters`,
    },
  });
}

const part = String.raw`\p{L}[\p{L}\p{M}]*(?:['-]\p{L}[\p{L}\p{M}]*)*\.?`;
const namePattern = new RegExp(`^${part}(?: ${part})*$`, 'u');

export function NameField(max: number) {
  return applyDecorators(
    TransformString((value) =>
      value
        .normalize('NFC')
        .trim()
        .replace(/\p{Zs}+/gu, ' ')
        .toLowerCase()
        .replace(/(^|[ '-])\p{L}/gu, (start) => start.toUpperCase()),
    ),
    IsString(),
    CodePointLength(2, max),
    Matches(namePattern, {
      message:
        'Name must contain letters and may include spaces, apostrophes, hyphens, or initials',
    }),
  );
}

// Preserve the existing email format accepted by both account types.
const emailPattern =
  /^(?:[a-z0-9_'+-]+\.)*[a-z0-9_'+-]*[a-z0-9_+-]@(?:[a-z0-9][a-z0-9-]*\.)+[a-z]{2,}$/;

export function EmailField() {
  return applyDecorators(
    TransformString((value) => value.trim().toLowerCase()),
    MaxLength(254),
    Matches(emailPattern, { message: 'email must be an email address' }),
  );
}

export function PhoneField() {
  return applyDecorators(
    TransformString((value) => value.trim()),
    Matches(/^\+[1-9]\d{7,14}$/, {
      message: 'Use E.164 phone format, e.g. +9779812345678',
    }),
  );
}

export function PasswordField(min: number) {
  return applyDecorators(
    IsString(),
    CodePointLength(min, 200),
    Matches(/\S/u, { message: 'Password cannot be blank' }),
  );
}
