/** 退回原因弹窗数据（回退一阶映射在描述文案用）。 */
const PREV_STAGE: Record<PhaseStage, FlowStatus> = {
  review: "data_entry",
  approval: "review",
  issuance: "approval",
  archived: "issuance",
};

// ……（组件定义与模板略）……
  /** stage → 该阶段的 act 端点（M03 全 act 模式，ADR-0035）。 */
  private act(stage: PhaseStage, req: FlowActionRequest) {
    switch (stage) {
      case "review":
        return this.api.receiptsActFlowReview(req);
      case "approval":
        return this.api.receiptsActFlowApprove(req);
      case "issuance":
        return this.api.receiptsActFlowIssuance(req);
      case "archived":
        return this.api.receiptsActFlowArchived(req);
    }
  }