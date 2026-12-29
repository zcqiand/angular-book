// 七阶段状态枚举与迁移表（教学复刻：非案例仓文件）。
// 状态值与中文文案对照冻结 tag v0.1.2-20261215 的 src/app/lib/flow-labels.ts
// 与 src/api/endpoints/model/flowStatus.ts，逐值一致。
export type Stage =
  | "receiving"
  | "task_assignment"
  | "data_entry"
  | "review"
  | "approval"
  | "issuance"
  | "archived"
  | "completed";

export const STAGE_LABELS: Record<Stage, string> = {
  receiving: "接样中",
  task_assignment: "分配中",
  data_entry: "录入中",
  review: "审核中",
  approval: "批准中",
  issuance: "发放中",
  archived: "归档中",
  completed: "已归档",
};

// 正向链：七阶段顺序推进，completed 为终态。
export const NEXT_STAGE: Partial<Record<Stage, Stage>> = {
  receiving: "task_assignment",
  task_assignment: "data_entry",
  data_entry: "review",
  review: "approval",
  approval: "issuance",
  issuance: "archived",
  archived: "completed",
};

// 退回映射：报告流四阶段各自回退一阶（对照 report-phase-page.ts 的 PREV_STAGE）。
export const PREV_STAGE: Partial<Record<Stage, Stage>> = {
  review: "data_entry",
  approval: "review",
  issuance: "approval",
  archived: "issuance",
};

// 动作三值对照契约 FlowAction：submit、return、withdraw；案例仓页面层只用前两个。
export type FlowActionName = "submit" | "return" | "withdraw";
