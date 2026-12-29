  async batchSubmit(): Promise<void> {
    if (this.selected().size === 0) {
      this.error.set("请先选择接样单");
      return;
    }
    this.submitting.set(true);
    this.error.set(null);
    try {
      const res = await firstValueFrom(
        this.act(this.stage(), {
          ids: Array.from(this.selected()),
          action: "submit",
          operator: "current-user",
        }),
      );
      const failed = (res ?? []).filter((r: FlowActionResult) => !r.ok);
      if (failed.length === 0) {
        this.notice.set(`${this.submitLabel()}完成（${this.selected().size} 单）`);
      } else {
        this.error.set(
          `${failed.length} 单处理失败：${(failed[0] as FlowActionResult).message ?? ""}`,
        );
      }
      await this.load();
    } catch (e) {
      this.error.set((e as { message?: string }).message || "提交失败");
    } finally {
      this.submitting.set(false);
    }
  }