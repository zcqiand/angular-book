                  <!-- @entry M03.F02.I01 安排按钮开弹窗 -->
                  <button mat-button (click)="openAssign(r)" data-fn="M03.F02.I01">
                    安排
                  </button>
                  @if (r.assigneeName) {
                    <!-- @entry M03.F02.I03 任务取消（已安排的接样单「取消任务」按钮，
                         清空 assignee + plannedTestDate；REQ-2026-043 镜像批回活） -->
                    <button
                      mat-button
                      class="danger"
                      (click)="cancelAssign(r)"
                      data-fn="M03.F02.I03"
                    >
                      取消任务
                    </button>
                  }