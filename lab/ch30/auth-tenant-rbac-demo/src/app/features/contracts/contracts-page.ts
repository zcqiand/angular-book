// 合同列表页占位（壳层之内唯一的业务页，30.12 小结口径）。
// 行级 data-fn="M02.F01.I01" 为绑定路线补位坐标，对照案例仓 contracts-list 行级属性。
// 删除按钮挂 *canPermission="'contract:delete'"（清单 30-13 的第三层防线演示）：
// acme 租户权限含 contract:delete 可见；切到 beta-lab 后按钮连同事件处理器移出 DOM。
import { Component, inject, signal } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { firstValueFrom } from "rxjs";

import { AuthStoreService } from "../../core/auth-store.service";
import { CanPermissionDirective } from "../../core/permission.directive";

interface ContractRow {
  id: string;
  contractCode: string;
  projectName: string;
  clientUnit: string;
}

@Component({
  selector: "app-contracts-page",
  imports: [CanPermissionDirective],
  template: `
    <h2>合同列表</h2>
    @if (error()) { <p class="error">{{ error() }}</p> }
    <table>
      <tbody>
        @for (c of rows(); track c.id) {
          <tr data-fn="M02.F01.I01">
            <td>{{ c.contractCode }}</td>
            <td>{{ c.projectName }}</td>
            <td>{{ c.clientUnit }}</td>
            <td>
              <ng-container *canPermission="'contract:delete'">
                <button type="button">删除</button>
              </ng-container>
            </td>
          </tr>
        }
      </tbody>
    </table>
  `,
})
export class ContractsPage {
  private readonly http = inject(HttpClient);
  private readonly store = inject(AuthStoreService);
  readonly rows = signal<ContractRow[]>([]);
  readonly error = signal("");

  constructor() {
    void this.load();
  }

  private async load(): Promise<void> {
    try {
      const rows = await firstValueFrom(
        this.http.get<ContractRow[]>("/api/contracts"),
      );
      this.rows.set(rows);
    } catch {
      // 401 已由 unauthorizedInterceptor 清会话导回 /login；此处只兜其余错误
      this.error.set("合同列表加载失败");
    }
  }
}
