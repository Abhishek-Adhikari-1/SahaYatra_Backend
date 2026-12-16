import {
  EmailField,
  NameField,
  PasswordField,
} from '../../../core/validation/fields.js';

export class CreatePlatformAdminDto {
  @NameField(100)
  name: string;

  @EmailField()
  email: string;

  @PasswordField(10)
  password: string;
}
