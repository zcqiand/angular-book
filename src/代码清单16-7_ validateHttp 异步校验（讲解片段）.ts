import { form, validateHttp } from '@angular/forms/signals';

readonly profileForm = form(this.model, (schemaPath) => {
  validateHttp(schemaPath.username, {
    // 值为空时返回 undefined 跳过校验，空值交回给 required
    request: ({ value }) =>
      value() ? `api/mock-users/check?username=${encodeURIComponent(value())}` : undefined,
    // 接口回执占用时返回错误对象，可用返回 null
    onSuccess: (resp, { value }) =>
      resp.taken ? { kind: 'usernameTaken', message: `用户名 ${value()} 已被占用` } : null,
    // 请求失败（HTTP 错误、网络错误等）走 onError，返回错误对象或 null
    onError: () => null,
    // debounce 只节流本条异步校验，同步规则照常即时反馈
    debounce: 300,
  });
});