  async load(): Promise<void> {
    this.loading.set(true);
    this.error.set(null);
    const param = this.categoryCode() !== "ALL" ? this.categoryCode() : undefined;
    // react Promise.all 1:1：汇总失败落 error，stats 失败静默（卡面留占位）
    const summaryP = firstValueFrom(
      this.api.summaryGetReportSummary(
        compactParams({ categoryCode: param }) as Parameters<
          SummaryService["summaryGetReportSummary"]
        >[0],
      ),
    ).then((res) => this.data.set(res ?? null));
    const statsP = firstValueFrom(this.api.summaryGetDashboardStats()).then((res) =>
      this.stats.set(res ?? null),
    );
    try {
      await Promise.all([
        summaryP.catch((e: unknown) => {
          this.data.set(null);
          this.error.set((e as { message?: string }).message || "汇总加载失败");
        }),
        statsP.catch(() => undefined),
      ]);
    } finally {
      this.loading.set(false);
    }
  }