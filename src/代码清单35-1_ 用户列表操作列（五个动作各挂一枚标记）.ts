          <td mat-cell *matCellDef="let u" class="ul-actions">
            <button mat-button data-fn="M00.F02.I03" (click)="openDetail(u)">详情</button>
            <button mat-button data-fn="M01.F02.I01" (click)="openRoles(u)">
              分配角色
            </button>
            <button mat-button data-fn="M00.F02.I04" (click)="openEdit(u)">编辑</button>
            <button mat-button data-fn="M00.F02.I08" (click)="openStatusToggle(u)">
              {{ u.status === "active" ? "停用" : "启用" }}
            </button>
            <button
              mat-button
              class="ul-del"
              data-fn="M00.F02.I05"
              (click)="openDelete(u)"
            >
              移除成员
            </button>
          </td>