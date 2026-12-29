// 阶段前置条件守卫与校验回执（教学复刻：非案例仓文件）。
// 前置条件口径对照案例仓页面与弹窗：接样与分配见 32.3 与 32.4 节清单，
// 报告四阶段的前端前置是批次非空。
import { NEXT_STAGE, PREV_STAGE } from "./flow-machine";
import type { FlowActionName, Stage } from "./flow-machine";

export type ReceiptRow = {
  id: string;
  stage: Stage;
  contractId: string;
  categoryCode: string;
  assigneeName: string;
  plannedTestDate: string;
  recordCount: number;
};

export type FlowReceipt = {
  id: string;
  ok: boolean;
  message?: string;
  from: Stage;
  to?: Stage;
  at: string;
  operator: string;
};

export function guardSubmit(r: ReceiptRow): string[] {
  const fails: string[] = [];
  if (r.stage === "receiving" && (!r.contractId || !r.categoryCode)) {
    fails.push("缺少所属合同或报告名称");
  }
  if (r.stage === "task_assignment" && (!r.assigneeName || !r.plannedTestDate)) {
    fails.push("未指定检测人员或计划日期");
  }
  if (r.stage === "data_entry" && r.recordCount === 0) {
    fails.push("尚无检测记录");
  }
  return fails;
}

export function apply(
  r: ReceiptRow,
  action: FlowActionName,
  operator: string,
  at: string,
): FlowReceipt {
  const base = { id: r.id, from: r.stage, at, operator };
  if (action === "submit") {
    if (r.stage === "completed") {
      return { ...base, ok: false, message: "已到终态" };
    }
    const fails = guardSubmit(r);
    if (fails.length > 0) {
      return { ...base, ok: false, message: fails.join("；") };
    }
    const to = NEXT_STAGE[r.stage]!;
    r.stage = to;
    return { ...base, ok: true, to };
  }
  // return 与 withdraw 同走退回映射；案例仓页面层只有 return 有调用点。
  const to = PREV_STAGE[r.stage];
  if (!to) {
    return { ...base, ok: false, message: "当前阶段无退回目标" };
  }
  r.stage = to;
  return { ...base, ok: true, to };
}
