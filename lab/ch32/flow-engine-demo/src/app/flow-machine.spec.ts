// 状态机规格测试（清单 32-18 的消费对象：npx vitest run src/app/flow-machine.spec.ts）。
// 覆盖：正向链 7 边、报告四阶段退回一阶、终态拒绝、按阶段守卫与回执字段。
// 纯 TS 模块测试，不依赖 Angular 运行时（清单 32-18 命令可直接裸跑 vitest）。
import { describe, expect, it } from "vitest";
import { NEXT_STAGE, PREV_STAGE, STAGE_LABELS } from "./flow-machine";
import type { Stage } from "./flow-machine";
import { apply, guardSubmit } from "./flow-guards";
import type { ReceiptRow } from "./flow-guards";

const STAGES: Stage[] = [
  "receiving",
  "task_assignment",
  "data_entry",
  "review",
  "approval",
  "issuance",
  "archived",
];

function row(stage: Stage, overrides: Partial<ReceiptRow> = {}): ReceiptRow {
  return {
    id: "R-001",
    stage,
    contractId: "HT-2026-001",
    categoryCode: "concrete-compress",
    assigneeName: "张工",
    plannedTestDate: "2026-12-30",
    recordCount: 3,
    ...overrides,
  };
}

describe("FlowMachine（lab/ch32 实测：清单 32-16/32-17/32-18 口径）", () => {
  it("状态枚举 8 值，中文文案与 STAGE_LABELS 逐值对应", () => {
    expect(Object.keys(STAGE_LABELS)).toHaveLength(8);
    expect(STAGE_LABELS.completed).toBe("已归档");
    expect(STAGE_LABELS.receiving).toBe("接样中");
  });

  it("正向链 7 边：NEXT_STAGE 把七阶段依次接通，completed 无出边", () => {
    expect(Object.keys(NEXT_STAGE)).toHaveLength(7);
    for (let i = 0; i < STAGES.length - 1; i++) {
      expect(NEXT_STAGE[STAGES[i]]).toBe(STAGES[i + 1]);
    }
    expect(NEXT_STAGE["archived"]).toBe("completed");
    expect(NEXT_STAGE["completed"]).toBeUndefined();
  });

  it("退回映射 4 边：报告流四阶段各回退一阶（对照 PREV_STAGE）", () => {
    expect(Object.keys(PREV_STAGE)).toHaveLength(4);
    expect(PREV_STAGE["review"]).toBe("data_entry");
    expect(PREV_STAGE["approval"]).toBe("review");
    expect(PREV_STAGE["issuance"]).toBe("approval");
    expect(PREV_STAGE["archived"]).toBe("issuance");
  });

  it("正向链全程推进：守卫齐备的单据 7 次 submit 到终态，回执逐次带起止阶段", () => {
    const r = row("receiving");
    let from: Stage = "receiving";
    const targets: Stage[] = [...STAGES.slice(1), "completed"];
    for (const to of targets) {
      const receipt = apply(r, "submit", "current-user", "2026-12-29T08:00:00Z");
      expect(receipt.ok).toBe(true);
      expect(receipt.from).toBe(from);
      expect(receipt.to).toBe(to);
      expect(r.stage).toBe(to);
      from = to;
    }
    expect(r.stage).toBe("completed");
  });

  it("终态拒绝：completed 再 submit 返回失败回执（message=已到终态），状态不变", () => {
    const r = row("completed");
    const receipt = apply(r, "submit", "current-user", "2026-12-29T08:00:00Z");
    expect(receipt.ok).toBe(false);
    expect(receipt.message).toBe("已到终态");
    expect(r.stage).toBe("completed");
  });

  it("接样守卫：合同或报告名称缺失被拦，失败回执列出未满足条件且状态不变", () => {
    const r = row("receiving", { contractId: "", categoryCode: "" });
    expect(guardSubmit(r)).toEqual(["缺少所属合同或报告名称"]);
    const receipt = apply(r, "submit", "current-user", "2026-12-29T08:00:00Z");
    expect(receipt.ok).toBe(false);
    expect(receipt.message).toBe("缺少所属合同或报告名称");
    expect(r.stage).toBe("receiving");
  });

  it("分配守卫：检测人员或计划日期缺失被拦", () => {
    const r = row("task_assignment", { assigneeName: "", plannedTestDate: "" });
    expect(guardSubmit(r)).toEqual(["未指定检测人员或计划日期"]);
    const receipt = apply(r, "submit", "current-user", "2026-12-29T08:00:00Z");
    expect(receipt.ok).toBe(false);
    expect(r.stage).toBe("task_assignment");
  });

  it("录入守卫：尚无检测记录（recordCount=0）被拦", () => {
    const r = row("data_entry", { recordCount: 0 });
    expect(guardSubmit(r)).toEqual(["尚无检测记录"]);
    const receipt = apply(r, "submit", "current-user", "2026-12-29T08:00:00Z");
    expect(receipt.ok).toBe(false);
    expect(receipt.message).toBe("尚无检测记录");
    expect(r.stage).toBe("data_entry");
  });

  it("退回路径：报告流四阶段各退一阶，回执记录起止阶段", () => {
    for (const [from, to] of Object.entries(PREV_STAGE) as [Stage, Stage][]) {
      const r = row(from);
      const receipt = apply(r, "return", "current-user", "2026-12-29T08:00:00Z");
      expect(receipt.ok).toBe(true);
      expect(receipt.from).toBe(from);
      expect(receipt.to).toBe(to);
      expect(r.stage).toBe(to);
    }
  });

  it("无退回目标：接样阶段 return 被拒（当前阶段无退回目标）", () => {
    const r = row("receiving");
    const receipt = apply(r, "return", "current-user", "2026-12-29T08:00:00Z");
    expect(receipt.ok).toBe(false);
    expect(receipt.message).toBe("当前阶段无退回目标");
    expect(r.stage).toBe("receiving");
  });

  it("withdraw 与 return 同走退回映射（契约第三动作，页面层无调用点）", () => {
    const r = row("approval");
    const receipt = apply(r, "withdraw", "current-user", "2026-12-29T08:00:00Z");
    expect(receipt.ok).toBe(true);
    expect(receipt.to).toBe("review");
    expect(r.stage).toBe("review");
  });

  it("回执字段与案例仓 act 回执逐项对应：id/ok/from/to/at/operator（message 失败时出现）", () => {
    const ok = apply(row("receiving"), "submit", "current-user", "2026-12-29T08:00:00Z");
    expect(Object.keys(ok).sort()).toEqual(["at", "from", "id", "ok", "operator", "to"]);
    expect(ok.operator).toBe("current-user");
    const bad = apply(
      row("receiving", { contractId: "" }),
      "submit",
      "current-user",
      "2026-12-29T08:00:00Z",
    );
    expect(Object.keys(bad)).toContain("message");
    expect(Object.keys(bad)).not.toContain("to");
  });
});
