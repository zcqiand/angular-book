import { signal } from '@angular/core';
import { form } from '@angular/forms/signals';

export class RegisterForm {
  // 表单数据源：第 9 章 signal() 在表单域的直接落点
  readonly model = signal({ username: '', email: '', accountType: 'personal', companyName: '' });
  // form() 返回字段树：profileForm.username().value() 读值，profileForm.username() 即字段状态
  readonly profileForm = form(this.model);
}