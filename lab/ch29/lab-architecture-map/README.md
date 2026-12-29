# ch29 lab-architecture-map（架构图 + 取证实测记录）

第 29 章《案例一：项目立项与架构设计》的阅读型实测工程：一页架构图的 Mermaid 源文件与冻结 tag 取证记录。本工程不装依赖、不可运行——交付物是三份静态文件：

| 文件 | 说明 |
| --- | --- |
| `architecture-map.mmd` | 图 29-1 的同源 Mermaid 源（flowchart TB，守卫/壳层/业务页/服务层四层，箭头自上而下） |
| `switch-tenant-minimal.ts` | 清单 29-4 的教学复刻件（非案例仓文件，与正文围栏逐字一致，P220 机扫 0 diff） |
| `README.md` | 本文件：取证命令与原始输出、表 29-1/29-2/29-3 对账、grep data-fn 核对、SSO 未实测标注 |

## 基准与指纹

- 被审正文：`output/xr-know-035/chapters/chapter-029.md`，sha256_8=`efbe42ff`（实测臂复算吻合）。
- 取证基准：冻结 tag `v0.1.2-20261215`，宿主仓 `xr-code-suite/output/lab-management-system-angular`（不在本书 035/code/ 内），tag 指向 commit `c49e8638`。全部取证命令只对该 tag 执行，工作区与 master 不作依据（与正文 29.2 节口径一致）。

## 一、冻结 tag 取证命令与原始输出

清单 29-1 的三条命令：

```bash
git ls-tree --name-only v0.1.2-20261215:src/
git ls-tree --name-only v0.1.2-20261215:src/app/
git show v0.1.2-20261215:src/app/app.routes.ts
```

前两条的原始输出（即 29.2 节目录职责清单的出处）：

```text
api
app
data
index.html
lib
main.ts
state
styles.css
tests
```

```text
app-shell
app.component.spec.ts
app.component.ts
app.config.ts
app.routes.ts
auth.guard.ts
features
lib
menus.ts
pages
ui
```

`git show v0.1.2-20261215:src/app/app.routes.ts` 原始输出全文（表 29-1 路由名与 29.7 决策一注释引文的出处）：

```ts
// 路由表 — 对应 react 仓 App.tsx 的 <Routes>（REQ-2026-031）。
// L-T0：/login + AppShell（守卫在 canActivate）+ index/dashboard 占位 + 兜底
// BadPathRedirect。业务页随 L-T1..L-T4 逐批真实现，路径坑位先占齐（react
// Sprint 2 同款策略：route 已占坑，侧栏点进去不 404）。
import { Routes } from "@angular/router";
import { AppShell } from "./app-shell/app-shell";
import { BadPathRedirectComponent } from "./app-shell/bad-path-redirect";
import { authGuard } from "./auth.guard";
import { BrandsPageComponent } from "./pages/brands-page";
import { CalculationMethodsPageComponent } from "./pages/calculation-methods-page";
import { ContractsPageComponent } from "./pages/contracts-page";
import { DataEntryPageComponent } from "./pages/data-entry-page";
import { DashboardPageComponent } from "./pages/dashboard-page";
import { GradesPageComponent } from "./pages/grades-page";
import { LoginPageComponent } from "./pages/login-page";
import { ModelsPageComponent } from "./pages/models-page";
import { ObjectsPageComponent } from "./pages/objects-page";
import { ParamInterfacesPageComponent } from "./pages/param-interfaces-page";
import { ParametersPageComponent } from "./pages/parameters-page";
import { ReceiptDetailPageComponent } from "./pages/receipt-detail-page";
import { ReceiptsPageComponent } from "./pages/receipts-page";
import { ReportApprovePageComponent } from "./pages/report-approve-page";
import { ReportArchivePageComponent } from "./pages/report-archive-page";
import { ReportIssuePageComponent } from "./pages/report-issue-page";
import { ReportNamesPageComponent } from "./pages/report-names-page";
import { ReportReviewPageComponent } from "./pages/report-review-page";
import { SpecialtiesPageComponent } from "./pages/specialties-page";
import { SpecificationsPageComponent } from "./pages/specifications-page";
import { StandardsPageComponent } from "./pages/standards-page";
import { SummaryPageComponent } from "./pages/summary-page";
import { TaskAssignmentPageComponent } from "./pages/task-assignment-page";
import { TechnicalRequirementsPageComponent } from "./pages/technical-requirements-page";

export const routes: Routes = [
  // Login: 独立布局（SSO orchestrator，不带 AppShell）
  { path: "login", component: LoginPageComponent },

  // 业务页全部包 AppShell（sidebar + header + content），守卫在壳层
  {
    path: "",
    canActivate: [authGuard],
    component: AppShell,
    children: [
      { path: "", component: DashboardPageComponent, pathMatch: "full" },
      // V016 菜单路径对齐：saas 仪表盘 path=dashboard（m-lab-dash）。
      // legacy 路径 `/` 保留，两路由同渲染 DashboardPage。
      { path: "dashboard", component: DashboardPageComponent },
      // L-T1..L-T4 业务页按批接线（models / specifications / ... / summary）
      // L-T1 批①：M06 检测能力主表 4 页（react 同名路径 1:1）
      { path: "inspection-specialties", component: SpecialtiesPageComponent },
      { path: "inspection-standards", component: StandardsPageComponent },
      { path: "inspection-parameters", component: ParametersPageComponent },
      { path: "inspection-objects", component: ObjectsPageComponent },
      // L-T1 批②：M06.F05 计算方法 + M06.F06 技术要求（react 同名路径 1:1；
      // V016 菜单双路径：calculation-methods / calculation-rules 同渲染）
      {
        path: "inspection-calculation-methods",
        component: CalculationMethodsPageComponent,
      },
      {
        path: "inspection-calculation-rules",
        component: CalculationMethodsPageComponent,
      },
      {
        path: "inspection-technical-requirements",
        component: TechnicalRequirementsPageComponent,
      },
      // L-T1 批③：M06.F07 报告名称 + M06.F08 参数界面（react 同名路径 1:1）
      { path: "report-names", component: ReportNamesPageComponent },
      { path: "param-interfaces", component: ParamInterfacesPageComponent },
      // L-T2 批：M02.F01 合同 + M04.F06-F09 码表 4 页（react 同名路径 1:1）
      { path: "contracts", component: ContractsPageComponent },
      { path: "models", component: ModelsPageComponent },
      { path: "specifications", component: SpecificationsPageComponent },
      { path: "grades", component: GradesPageComponent },
      { path: "brands", component: BrandsPageComponent },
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
    ],
  },

  // 兜底 404 / bad-path：react 的 `*` 在顶层（不带 AppShell）——/undefined 等
  // saas 模板残渣在无壳层时静默 navigate "/"，真 404 全屏渲染。
  { path: "**", component: BadPathRedirectComponent },
];
```

决策三补充取证，`git show v0.1.2-20261215:package.json` 原始输出全文（依赖清单里没有 @angular/ssr，工程保持浏览器端渲染默认形态）：

```json
{
  "name": "lab-management-system-angular",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "ng serve",
    "build": "ng build",
    "preview": "ng serve",
    "gate": "cd ../.. && python scripts/gate.py -p lab-management-system-angular",
    "test": "ng test",
    "trace": "node scripts/trace-test.mjs",
    "lint": "eslint src",
    "format": "prettier --write src tests",
    "typecheck": "tsc -p tsconfig.app.json --noEmit"
  },
  "dependencies": {
    "@angular/animations": "22.2.4",
    "@angular/cdk": "^22.2.5",
    "@angular/common": "^22.2.0",
    "@angular/compiler": "^22.2.0",
    "@angular/core": "^22.2.0",
    "@angular/forms": "^22.2.0",
    "@angular/material": "^22.2.5",
    "@angular/platform-browser": "^22.2.0",
    "@angular/router": "^22.2.0",
    "@tanstack/angular-query": "^5.0.0-rc.5",
    "@vscode/markdown-it-katex": "^1.1.2",
    "katex": "^0.19.1",
    "markdown-it": "^15.0.3",
    "material-icons": "^1.13.14",
    "rxjs": "^7.8.0",
    "tslib": "^2.3.0"
  },
  "devDependencies": {
    "@angular/build": "^22.2.0",
    "@angular/cli": "^22.2.0",
    "@angular/compiler-cli": "^22.2.0",
    "@eslint/js": "^9.17.0",
    "@testing-library/dom": "^10.4.2",
    "@testing-library/jest-dom": "^7.0.1",
    "@types/markdown-it": "^14.2.0",
    "@types/node": "^22.10.0",
    "angular-eslint": "^22.6.0",
    "eslint": "^9.17.0",
    "jose": "^6.2.14",
    "jsdom": "^30.0.0",
    "orval": "^7.21.0",
    "prettier": "^3.4.0",
    "typescript": "~6.0.0",
    "typescript-eslint": "^8.18.0",
    "vitest": "^4.0.8"
  }
}
```

## 二、表 29-1 路由对照表对账（九行逐行）

对 `git show v0.1.2-20261215:src/app/app.routes.ts` 机扫计数：`path: "` 共 28 处 = 顶层 3 条 + 壳层 children 25 条（其中 4 条为多行对象：壳层空路径与 calculation-methods/calculation-rules/technical-requirements），与正文「顶层只有 3 条记录」「共 25 条」一致。九行逐行结论：

1. `/` 与 `/dashboard` → `DashboardPageComponent` 两条路径同渲染 ✓（`path: ""` pathMatch full + `path: "dashboard"`，tag 注释「legacy 路径 `/` 保留，两路由同渲染」）。
2. `/inspection-specialties` 等 7 条 → 检测能力 6 个页面组件，计算方法页两路径 ✓（specialties/standards/parameters/objects/calculation-methods/calculation-rules/technical-requirements；calculation-methods 与 calculation-rules 同渲染 `CalculationMethodsPageComponent`）。
3. `/report-names`、`/param-interfaces` → 检测能力 ✓（tag 注释 M06.F07/F08）。
4. `/contracts` → `ContractsPageComponent`，合同 ✓。
5. `/models`、`/specifications`、`/grades`、`/brands` → 基础数据 4 码表 ✓（tag 注释 M04.F06-F09）。
6. `/receipts`、`/receipts/:id` → 试验过程 ✓（M03.F01/M03.F09）。
7. `/task-assignment`、`/data-entry` → 试验过程 ✓（M03.F02/F03）。
8. `/report-review` 等 4 条 → 试验过程 ✓（review/approve/issue/archive，M03.F05-F08）。
9. `/summary` → `SummaryPageComponent`，汇总 ✓（M05.F01）。

九行合计覆盖 25 条子路由，六个分组（仪表盘/检测能力/合同/基础数据/试验过程/汇总）与正文一致。`/login` 独立挂载与末位通配 `**` 兜底亦在 tag 实码中确认。

## 三、表 29-2 状态边界对账

- 认证与租户上下文：`src/state/auth-store.service.ts` 在 tag 内存在；源文件头注释「AuthState 4 态 FSM: idle → anonymous → awaiting_tenant → authenticated」与正文四态一致；localStorage 读写段在文件内（key 名锁在 TOKEN_STORAGE_KEYS）✓；`tenant-switcher.ts` 以 `inject(AuthStoreService)` 消费 ✓。
- 服务端缓存：`provideTanStackQuery(() => new QueryClient())` 以工厂形态出现在 app.config.ts（清单 29-2 与 tag 逐字一致，节选注释略）✓。
- 页面本地信号：组件内 signal/computed（tenant-switcher.ts 的 `error`/`pending` 即实例）✓。

## 四、表 29-3 功能树清点对账（机扫）

对 `git show v0.1.2-20261215:docs/functions/function-tree.md` 按状态列逐模块机扫（行形 `| Mxx.Fyy.Izz | … | 状态 |`），结果与表 29-3 全行全列一致：

| 模块 | fn-ID 总数 | 已上线 | 开发中 | 已废弃 |
| --- | --- | --- | --- | --- |
| M00 | 2 | 2 | 0 | 0 |
| M01 | 10 | 7 | 2 | 1 |
| M02 | 5 | 4 | 1 | 0 |
| M03 | 66 | 41 | 4 | 21 |
| M04 | 16 | 0 | 0 | 16 |
| M05 | 6 | 5 | 1 | 0 |
| M06 | 65 | 0 | 0 | 65 |
| 合计 | 170 | 59 | 8 | 103 |

机检注记：对全仓朴素 grep fn-ID 会把 M05 数成 7——`M05.F02.I01` 出现在 M05.F01.I06 的备注里，是对后端仓 ID 的引用而非前端树条目；按树条目口径 M05=6 成立。「已废弃不等于代码删除」亦核实：M04/M06 的页面与路由在 tag 内仍在（`features/dicts/`、`features/inspection-capability/`、routes.ts 的 models/inspection-* 等路由均存在）。

## 五、grep data-fn 核对记录（本章 6 个编号）

逐条对 tag 执行 `git grep -n data-fn="<编号>" <tag> -- <源码路径>`（M03.F09.I01 为注释标记形态，用 ID 检索），原始命中：

```text
M00.F02.I01
  v0.1.2-20261215:src/app/app-shell/tenant-switcher.ts:31:        data-fn="M00.F02.I01"
M01.F04.I01
  v0.1.2-20261215:src/app/app-shell/sidebar-nav.html:3:  data-fn="M01.F04.I01"
M02.F01.I01
  v0.1.2-20261215:src/app/features/contracts/contracts-list.ts:137:                <tr data-fn="M02.F01.I01">
M03.F01.I01
  v0.1.2-20261215:src/app/features/receipts/receipts-list.ts:148:              <tr data-fn="M03.F01.I01">
M03.F09.I01
  v0.1.2-20261215:src/app/features/receipts/receipt-detail.ts:44:            <!-- @entry M03.F09.I01 接样单详情页 -->
M05.F01.I02
  v0.1.2-20261215:src/app/features/summary/summary-list.ts:149:        <div class="grid grid5" data-fn="M05.F01.I02">
```

六条命中路径与正文 29.5 节列出的「6 个编号与源码路径」逐条一致；对 function-tree.md 状态列核对，6 个编号全部「已上线」，与正文「本章涉及的 6 个编号全部落在已上线一档」一致。

## 六、fn-ID 绑定句 vs case-import-registry.json

`output/xr-know-035/case-import-registry.json` 中 lab-management-system-angular（tag v0.1.2-20261215）的 chapter=29 条目：fn_ids 与 source_paths 各 6 项，与正文绑定句逐条相同（机器断言通过）。表 29-4 四行对 registry chapter=30/31/32/33 复核：第 30 章 4 编号 4 路径、第 31 章 10 编号 3 路径、第 32 章 10 编号 8 路径、第 33 章 5 编号 1 路径，与正文表 29-4 的压缩写法（「至 I03」「各 I01」「报告流 4 页」）展开后一致。

## 七、P220 围栏逐字契约

清单 29-4 围栏体由脚本从 chapter-029.md 程序化提取落盘为 `switch-tenant-minimal.ts`，落盘后读回与围栏体逐字节比对：0 diff。清单 29-2/29-3/29-5 同法与 tag 实码比对（节选=剥注释行），逐字一致。清单 29-4 无编译主张（教学复刻件，静态交付），未执行 tsc。

## 八、SSO 未实测项标注

正文 29.7 决策一引用的路由表注释「独立布局（SSO orchestrator，不带 AppShell）」在 tag 的 app.routes.ts 注释中逐字存在。本章未对 SSO 登录流程做任何运行时实测，正文也未引用任何 SSO 行为输出（无命令输出、无截图主张），仅转写 tag 注释口径——如实标注，未虚构。`login-page.ts` 的 orchestrator 行为未验证。

## 九、复跑

取证命令均为只读 git 命令，可直接复跑核对。本 README 第一、五节的原始输出由 `_work/build_ch29_lab.py` 程序化注入（该脚本同时内置表 29-1/29-3/registry/P220 全部机器断言，断言失败即不落正式件）；`_work/` 为临时区不入库，仅脚本可留作复跑入口。

## 练习记录

正文 29.10 节练习 1-4 的读者结果各记一行在本节之后追加（本实测臂不代做练习，只核练习引用的命令与文件均真实可达）。
