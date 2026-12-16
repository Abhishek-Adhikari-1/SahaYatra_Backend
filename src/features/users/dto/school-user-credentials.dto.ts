import {
  EmailField,
  NameField,
  PasswordField,
} from '../../../core/validation/fields.js';

export class SchoolUserCredentialsDto {
  @NameField(80)
  name: string;

  @EmailField()
  email: string;

  @PasswordField(8)
  password: string;
}
