  async submitReceipt(id: string): Promise<void> {
    this.submitting.set(id);
    this.notice.set(null);
    this.error.set(null);
    try {
      const res = await firstValueFrom(
        this.api.receiptsActFlowReceiving({
          ids: [id],
          action: "submit",
          operator: "current-user",
        }),
      );
      const r = res[0];
      if (r?.ok) {
        this.notice.set("接样单已提交到任务安排");
        await this.load();
      } else {
        this.error.set(r?.message ?? "提交失败");
      }
    } catch (err) {
      this.error.set((err as { message?: string }).message || "提交失败");
    } finally {
      this.submitting.set(null);
    }
  }