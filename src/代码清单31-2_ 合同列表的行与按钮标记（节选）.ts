          <!-- @entry M02.F01.I02 新建合同按钮 -->
          <button mat-button (click)="openCreate()" data-fn="M02.F01.I02">
            新建合同
          </button>
        </div>
        <!-- ……（状态筛选与关键字搜索工具条略）…… -->
            <tbody>
              @if (items().length === 0) {
                <tr>
                  <td colspan="7" class="empty">（无数据）</td>
                </tr>
              }
              @for (c of items(); track c.id) {
                <tr data-fn="M02.F01.I01">
                  <td class="mono">{{ c.contractCode }}</td>
                  <td>{{ c.projectName }}</td>
                  <td>{{ c.clientUnit }}</td>
                  <td>{{ c.witness }}</td>
                  <!-- ……（状态徽标与委托日期单元格略）…… -->
                  <td class="ops">
                    <button mat-button (click)="openEdit(c)">编辑</button>
                    <button
                      mat-button
                      class="danger"
                      (click)="askDelete(c)"
                      data-fn="M02.F01.I03"
                    >
                      删除
                    </button>
                  </td>
                </tr>
              }
            </tbody>