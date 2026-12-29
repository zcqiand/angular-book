        <div>
          <!-- @entry M03.F01.I01 接样管理列表页 -->
          <h1>接样管理</h1>
          <p class="desc">M03.F01 接样单 CRUD 与提交</p>
        </div>
        <!-- @entry M03.F01.I03 新建接样按钮（REQ-2026-043 锚位重排：创建接口语义） -->
        <button mat-button (click)="openCreate()" data-fn="M03.F01.I03">新建接样</button>
      </div>
      <!-- ……（提示条、筛选工具条与表格列定义略）…… -->
                <td class="ops">
                  @if (r.flowStatus === "receiving") {
                    <!-- 提交调 /api/receipts/receiving/act（M03.F01.I08 act 端点页面级
                         消费），不挂页面 data-fn（REQ-2026-043：旧 I04 假锚退役） -->
                    <button
                      mat-button
                      (click)="submitReceipt(r.id)"
                      [disabled]="submitting() === r.id"
                    >
                      提交
                    </button>
                  }
                  <button mat-button (click)="openEdit(r)" data-fn="M03.F01.I04">
                    编辑
                  </button>
                  @if (r.flowStatus === "receiving") {
                    <button
                      mat-button
                      class="danger"
                      (click)="askDelete(r)"
                      data-fn="M03.F01.I05"
                    >
                      删除
                    </button>
                  }
                </td>