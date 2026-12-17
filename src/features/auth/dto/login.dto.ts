import {
  CodePointLength,
  EmailField,
} from '../../../core/validation/fields.js';

export class LoginDto {
  @EmailField()
  email: string;

  @CodePointLength(1, 200)
  password: string;
}
