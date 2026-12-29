import { form, required, email, minLength, maxLength } from '@angular/forms/signals';

readonly profileForm = form(this.model, (schemaPath) => {
  required(schemaPath.username, { message: '用户名必填' });
  minLength(schemaPath.username, 3, { message: '用户名至少 3 个字符' });
  maxLength(schemaPath.username, 20, { message: '用户名最多 20 个字符' });
  required(schemaPath.email, { message: '邮箱必填' });
  email(schemaPath.email, { message: '邮箱格式不正确' });
});