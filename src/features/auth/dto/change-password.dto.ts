import {
  CodePointLength,
  PasswordField,
} from '../../../core/validation/fields.js';

export class ChangePasswordDto {
  @CodePointLength(1, 200)
  currentPassword: string;
  @PasswordField(8)
  newPassword: string;
}
