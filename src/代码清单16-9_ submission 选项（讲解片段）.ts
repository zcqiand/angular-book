readonly profileForm = form(this.model, (schemaPath) => {
  /* 16.4-16.6 节的全部规则 */
}, {
  submission: {
    action: async (f) => {
      const resp = await saveUser(f().value());
      if (!resp.ok) {
        // 服务端错误用 mock 数据回显，不虚构后端错误码
        this.serverError.set(resp.message ?? '');
        return;
      }
      f().reset({ username: '', email: '', accountType: 'personal', companyName: '' });
      this.succeeded.set(true);
    },
  },
});