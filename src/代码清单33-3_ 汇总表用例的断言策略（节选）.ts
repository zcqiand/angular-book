// 断言锚：表头列标签 + 委托编号形状 + 统计卡字段；不锚易变的计数值。
fnTest(
  ["M05.F01.I01"],
  "F01 渲染标题 + 汇总表表头（真后端 columns 穿透）",
  async () => {
    renderList();
    await waitFor(() => {
      fixture.detectChanges();
      expect(screen.getByText("报告汇总")).toBeTruthy();
      const headers = screen.getAllByRole("columnheader");
      const labels = headers.map((h) => h.textContent ?? "");
      expect(labels).toContain("委托编号");
      expect(labels).toContain("报告编号");
    });
  },
);