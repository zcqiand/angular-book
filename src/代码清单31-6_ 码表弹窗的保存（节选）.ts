  body = {
    inspectionObjectCode:
      this.data.editing?.inspectionObjectCode ?? this.data.objects[0]?.code ?? "",
    code: this.data.editing?.code ?? "",
    name: this.data.editing?.name ?? "",
    remark: this.data.editing?.remark ?? "",
  };

  /** code 留空走后端 coerce 生成（nextjs 同款；契约 code 必填由 coerce 兜住，
   *  弹窗不设前置守卫——三端 spec 不填代码字段）。 */
  async submit(): Promise<void> {
    if (!this.body.inspectionObjectCode || !this.body.name.trim()) return;
    this.saveError.set(null);
    try {
      if (this.data.editing) {
        await this.data.resource.update(this.data.editing.code, {
          name: this.body.name.trim(),
          remark: this.body.remark,
        });
      } else {
        await this.data.resource.create({
          code: this.body.code.trim(),
          inspectionObjectCode: this.body.inspectionObjectCode,
          name: this.body.name.trim(),
          remark: this.body.remark,
        });
      }
      this.ref.close(true);
    } catch (e) {
      this.saveError.set((e as { message?: string }).message || "保存失败");
    }
  }