import { form, hidden, required } from '@angular/forms/signals';

readonly profileForm = form(this.model, (schemaPath) => {
  // 账号类型为个人时，企业名称转入隐藏态
  hidden(schemaPath.companyName, {
    when: ({ valueOf }) => valueOf(schemaPath.accountType) === 'personal',
  });
  required(schemaPath.companyName, { message: '企业名称必填' });
});