      // L-T3① 批：M03.F01 接样 + M03.F09 接样单详情（react 同名路径 1:1）
      { path: "receipts", component: ReceiptsPageComponent },
      { path: "receipts/:id", component: ReceiptDetailPageComponent },
      // L-T3② 批：M03.F02 任务分配 + M03.F03 数据录入（react 同名路径 1:1）
      { path: "task-assignment", component: TaskAssignmentPageComponent },
      { path: "data-entry", component: DataEntryPageComponent },
      // L-T4 批：M03.F05-F08 报告流 4 阶段 + M05.F01 汇总（react 同名路径 1:1）
      { path: "report-review", component: ReportReviewPageComponent },
      { path: "report-approve", component: ReportApprovePageComponent },
      { path: "report-issue", component: ReportIssuePageComponent },
      { path: "report-archive", component: ReportArchivePageComponent },
      { path: "summary", component: SummaryPageComponent },