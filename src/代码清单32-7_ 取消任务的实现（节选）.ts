  // 任务取消——M03.F02.I03：清空 assigneeName/assigneeId/plannedTestDate，回到未分配态。
  // 任务字段走契约专用端点 PUT /api/receipts/{id}/task（UpdateSampleReceiptRequest
  // 不含 assignee* 字段）。REQ-2026-043 镜像批回活（vue handleCancelAssign 同语义，
  // angular 惯用形：失败走页内 error 条非 alert）；行保持已安排态可重试。
  async cancelAssign(r: SampleReceipt): Promise<void> {
    this.error.set(null);
    try {
      await firstValueFrom(this.api.receiptsAssignTask(r.id, { assigneeName: "" }));
      await this.load();
    } catch (err) {
      this.error.set((err as { message?: string }).message || "取消任务失败");
    }
  }