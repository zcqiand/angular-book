import { Component, signal } from '@angular/core';
import {
  FormField,
  FormRoot,
  email,
  form,
  hidden,
  maxLength,
  minLength,
  required,
  validateHttp,
} from '@angular/forms/signals';
import { checkUsernameResponse, saveUser } from './mock-users';

@Component({
  selector: 'app-register-form',
  imports: [FormField, FormRoot],
  templateUrl: './register-form.html',
  styleUrl: './register-form.scss',
})
export class RegisterForm {
  readonly succeeded = signal(false);
  readonly serverError = signal('');

  readonly model = signal({
    username: '',
    email: '',
    accountType: 'personal',
    companyName: '',
  });

  readonly profileForm = form(
    this.model,
    (schemaPath) => {
      required(schemaPath.username, { message: '用户名必填' });
      minLength(schemaPath.username, 3, { message: '用户名至少 3 个字符' });
      maxLength(schemaPath.username, 20, { message: '用户名最多 20 个字符' });
      validateHttp(schemaPath.username, {
        request: ({ value }) =>
          value() ? `api/mock-users/check?username=${encodeURIComponent(value())}` : undefined,
        onSuccess: (resp, { value }) =>
          checkUsernameResponse(resp).taken
            ? { kind: 'usernameTaken', message: `用户名 ${value()} 已被占用` }
            : null,
        // onError 处理请求失败分支（HTTP/网络错误），返回 null 表示不产生校验错误
        onError: () => null,
        debounce: 300,
      });
      required(schemaPath.email, { message: '邮箱必填' });
      email(schemaPath.email, { message: '邮箱格式不正确' });
      hidden(schemaPath.companyName, {
        when: ({ valueOf }) => valueOf(schemaPath.accountType) === 'personal',
      });
      required(schemaPath.companyName, { message: '企业名称必填' });
    },
    {
      submission: {
        action: async (f) => {
          const resp = await saveUser(f().value());
          if (!resp.ok) {
            this.serverError.set(resp.message ?? '');
            return;
          }
          f().reset({ username: '', email: '', accountType: 'personal', companyName: '' });
          this.succeeded.set(true);
        },
      },
    },
  );
}
