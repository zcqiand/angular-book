import { TestBed } from "@angular/core/testing";
import { screen } from "@testing-library/dom";
import { beforeEach, describe, expect, it } from "vitest";

import { SummaryTableComponent } from "./summary-table";

// 断言策略与案例仓一致：只落稳定标签，不落易变计数值。
describe("汇总表组件", () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [SummaryTableComponent] });
  });

  it("渲染表头列标签", () => {
    const fixture = TestBed.createComponent(SummaryTableComponent);
    fixture.detectChanges();
    const labels = screen
      .getAllByRole("columnheader")
      .map((h) => h.textContent ?? "");
    expect(labels).toContain("委托编号");
    expect(labels).toContain("工程名称");
    expect(labels).toContain("流程状态");
    expect(labels).toContain("结论");
    expect(labels).toContain("报告编号");
  });

  it("筛选无命中时渲染空态", () => {
    const fixture = TestBed.createComponent(SummaryTableComponent);
    fixture.componentInstance.flowStatus.set("issuance");
    fixture.detectChanges();
    expect(screen.getByText("暂无报告")).toBeTruthy();
    expect(screen.getByText("该类别下还没有接样单")).toBeTruthy();
  });
});
