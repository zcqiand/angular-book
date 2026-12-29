# lab/ch33/summary-delivery-check — 案例一交付验收验证工程

xr-know-035《Angular 书》第 33 章复刻工程。把冻结 tag（lab-management-system-angular，v0.1.2-20261215，rev `c49e8638`）汇总页的筛选交互、三个汇总纯函数与两条测试文件复刻成可独立运行的工程（清单 33-2/33-4/33-5 与工程文件逐字节全等，见第 5 节），并按清单 33-6 跑完交付验收命令。偏离项全部申报于工程根 `_WORK-W申报.md`（7 条），正文零写操作。

## 1. 运行环境（盘上实测口径）

| 项 | 实测值 |
| --- | --- |
| Node | v24.15.0 |
| @angular/core / forms | 22.3.4（package.json 记 `^22.3.0`，沿 lab/ch16/ch31/ch32 判例） |
| @angular/build / cli | 22.3.2 |
| vitest | 5.1.2（`@angular/build:unit-test` builder 内嵌；裸跑同版本，jsdom 31.3.0） |
| @testing-library/dom | 10.4.2 |
| TypeScript | 6.0.3（package.json 记 `~6.0.2`） |

版本口径分两线沿正文 33.4 口径：手装案例仓（tag）runner 为 Vitest ^4.0.8 + jsdom + @testing-library/dom + 自定义 fnReporter（tag angular.json test 目标实录见第 6 节 #9）；随书仓本工程按 ch31/ch32 工程惯例落 vitest 5.1.2（builder 内嵌），差异已申报 W2。

## 2. 实测六项清单（MANIFEST 实测臂作业卡）

| # | 实测项 | 结果 |
| --- | --- | --- |
| 1 | `npx vitest run src/app/summary-metrics.spec.ts src/app/summary-table.spec.ts` → 5 条用例全过（3+2） | **5/5 全过**，但需拆双命令（W2）：裸 vitest 只能跑纯函数 spec（3/3），组件 spec 报 `Need to call TestBed.initTestEnvironment() first`，改走 builder `npx ng test --no-watch --include=src/app/summary-table.spec.ts`（2/2）。探针与输出原文见 4.1/4.2/4.3 |
| 2 | `npx tsc -p tsconfig.app.json --noEmit` → 退出码 0 | **EXIT 0**（零输出，见 4.4） |
| 3 | `npx ng build` → 退出码 0；browser 目录文件清单、字节数与预算计量段原文 | **EXIT 0**，Initial total 177.47 kB，零预算警告（工程与 tag 的 angular.json 均无 budgets 段），见 4.5 |
| 4 | 真链路探针替代口径 | **已登记**，见第 6 节 #4 与 tag 证据摘录 |
| 5 | fence ↔ lab 逐字 diff：清单 33-2/33-4/33-5 与工程文件零差异（含注释） | **3/3 逐字节全等（0 mismatch）**，对账脚本 `_work/p220_recheck.py`；tag 摘录侧 33-3 缩进改排逐字一致、**33-1 有 4 行实质差异（W5）**，见第 5 节 |
| 6 | 表 33-1 各行走查命令复跑结果回填 | **16 行逐行回填**见第 7 节：8 行本工程实测/静态可核，4 行延用 ch31/ch32 lab README 已录走查，1 行计数口径差（W7），运行实录类差异汇总 W6 |

## 3. 工程结构

```
src/
├── app/
│   ├── summary-table.ts        # 清单 33-2 围栏逐字节（107 行，含注释；SummaryColumn 内联不拆件）
│   ├── summary-metrics.ts      # pct / funnelTotal / funnelWidth + FUNNEL_LABELS，公式与 tag 同款
│   ├── summary-metrics.spec.ts # 清单 33-4 围栏逐字节（26 行）
│   ├── summary-table.spec.ts   # 清单 33-5 围栏逐字节（33 行）
│   ├── app.ts / app.config.ts  # 装配页（挂 app-summary-table）+ zoneless
├── ui/
│   └── empty-state.component.ts  # EmptyStateComponent，title + descriptionText 两输入
├── index.html / main.ts / styles.css
```

- **落位说明（W1）**：MANIFEST 卡面把空态组件列在 `src/app/ui/`，但清单 33-2 围栏 import 行 `from "../ui/empty-state.component"` 自 `src/app/summary-table.ts` 解析到 `src/ui/`——围栏逐字一致（实测项 5）优先，组件落 `src/ui/empty-state.component.ts`。
- `interface SummaryColumn` 沿围栏内联在 summary-table.ts，未拆 summary-model.ts（卡面允许拆件，不拆免登记）。
- EmptyStateComponent 为复刻件（非围栏锁定）：input 形态对齐 tag `src/app/ui/empty-state.component.ts` 的 title/descriptionText，tag 侧 icon 输入挂 Material 图标，复刻层不引 Material 省略该输入。
- **tsconfig（W3）**：沿 ch31/ch32 同款 tsconfig 但移除 `noPropertyAccessFromIndexSignature`——清单 33-2 围栏行 `track row.commissionCode` 是 Record 索引签名点访问，该开关在位时 ng build AOT 模板类型检查报 TS4111（探针证据 `_work/ts4111_probe.log`）。工程侧适配使围栏逐字内容可编译，围栏零改动。

## 4. 命令与输出原文

### 4.1 纯函数单测（裸 vitest，清单 33-6 第 1 条的纯函数半边 / 表 33-1 行 7）

```
$ npx vitest run src/app/summary-metrics.spec.ts

 RUN  v5.1.2 D:/qiand-life/1-projects/xr-knowledge-suite/output/xr-know-035/code/angular-book/lab/ch33/summary-delivery-check


 Test Files  1 passed (1)
      Tests  3 passed (3)
   Start at  13:16:55
   Duration  168ms (import 46%, transform 24%, worker 16%, tests 13%, environment 1%)
```
（完整输出：`_work/vitest_metrics.log`；exit code 0）

### 4.2 组件测试（builder 等价命令，表 33-1 行 8；清单 33-6 原文命令不可直接执行的探针见 4.3）

```
$ npx ng test --no-watch --include=src/app/summary-table.spec.ts
❯ Building...
✔ Building...
Application bundle generation complete. [1.274 seconds] - 2026-12-29T05:16:45.168Z


 RUN  v5.1.2 D:/qiand-life/1-projects/xr-knowledge-suite/output/xr-know-035/code/angular-book/lab/ch33/summary-delivery-check


 Test Files  1 passed (1)
      Tests  2 passed (2)
   Start at  13:16:45
   Duration  1.44s (environment 52%, setup 20%, tests 10%, import 9%, transform 8%, worker 1%)
```
（完整输出：`_work/vitest_ngtest_table.log`；exit code 0。用例明细：渲染表头列标签 + 筛选无命中时渲染空态，两用例断言文案与清单 33-2 空态/表头数据逐字对应）

### 4.3 清单 33-6 原文合并命令探针（W2 证据）

```
$ npx vitest run src/app/summary-metrics.spec.ts src/app/summary-table.spec.ts
（前略）
 FAIL  src/app/summary-table.spec.ts > 汇总表组件 > 渲染表头列标签
 FAIL  src/app/summary-table.spec.ts > 汇总表组件 > 筛选无命中时渲染空态
Error: Need to call TestBed.initTestEnvironment() first
（中略）
 Test Files  1 failed | 1 passed (2)
      Tests  2 failed | 3 passed (5)
```
（完整输出：`_work/vitest_probe_combined2.log`；exit code 1。纯函数 3 条全过、组件 2 条在 TestBed 初始化处失败——与 ch31 W2 / ch32 判例同族：裸 vitest 无 Angular 测试基座，组件 spec 须走 builder）

### 4.4 类型检查（表 33-1 行 13）

```
$ npx tsc -p tsconfig.app.json --noEmit
（零输出）
```
（完整输出：`_work/tsc_noemit.log`；exit code 0）

### 4.5 生产构建（表 33-1 行 10/11/12）

```
$ npx ng build
❯ Building...
✔ Building...
Initial chunk files | Names         |  Raw size | Estimated transfer size
main-E7ZVHENZ.js    | main          | 177.24 kB |                49.59 kB
styles-IGZLSELT.css | styles        | 231 bytes |               231 bytes

                    | Initial total | 177.47 kB |                49.82 kB

Application bundle generation complete. [1.596 seconds] - 2026-12-29T05:21:09.647Z

Output location: D:\qiand-life\1-projects\xr-knowledge-suite\output\xr-know-035\code\angular-book\lab\ch33\summary-delivery-check\dist\summary-delivery-check
```
（完整输出：`_work/build.log`；exit code 0）

- browser 目录文件清单与字节数（`find dist -type f -printf "%p %s\n"` 原文）：

```
dist/summary-delivery-check/3rdpartylicenses.txt 16953
dist/summary-delivery-check/browser/index.html 728
dist/summary-delivery-check/browser/main-E7ZVHENZ.js 177240
dist/summary-delivery-check/browser/styles-IGZLSELT.css 231
```

- 产物与哈希文件名：`main-E7ZVHENZ.js` / `styles-IGZLSELT.css` 均带内容哈希（outputHashing=all）；复刻工程无路由段，不存在按路由拆分 chunk（tag 侧 25 条业务路由直挂的实况为案例仓口径，见第 6 节 #1 与 W4）。
- 预算计量段：本工程 angular.json 无 budgets 段（沿正文 33.6 口径），输出零预算警告行——默认基线未触发警告。

## 5. fence ↔ lab 逐字对账（实测项 5 + tag 摘录侧）

对账脚本：`_work/p220_recheck.py`（沿 lab/ch32 同名脚本形态改造；lab 侧=逐字节全等，tag 摘录侧=连续子序列 → 缩进容忍按序子序列 → 差异行清单三档）。输入=`chapters/chapter-033.md`（已拼装正文）。

```
[MISMATCH] 代码清单33-1: 汇总页的并行取数与失败分账（节选） | src/app/features/summary/summary-list.ts | 差异行 4 行（strip 后 tag 内不存在）: '    // 两条链并行：GET /api/summary 与 GET /api/summary/stats' || '      this.api.summaryGetReportSummary(compactParams({ categoryCode: param })),' || '        // 汇总失败写 error 信号，页面出提示条' || '        // 统计失败静默，数值卡保留「-」占位' | 对照: tag v0.1.2-20261215:src/app/features/summary/summary-list.ts
[OK] 代码清单33-2: 复刻工程的汇总表组件 | lab/ch33/summary-delivery-check/src/app/summary-table.ts | 工程文件逐字节全等（107 行，含注释） | 对照: 工程文件 …\lab\ch33\summary-delivery-check\src\app\summary-table.ts
[OK] 代码清单33-3: 汇总表用例的断言策略（节选） | src/app/features/summary/summary-list.spec.ts | 16 行逐字命中（按序子序列（缩进容忍，节选跨行省略）） | 对照: tag v0.1.2-20261215:src/app/features/summary/summary-list.spec.ts
[OK] 代码清单33-4: 复刻工程的 3 条纯函数单测 | lab/ch33/summary-delivery-check/src/app/summary-metrics.spec.ts | 工程文件逐字节全等（26 行，含注释） | 对照: 工程文件 …\lab\ch33\summary-delivery-check\src\app\summary-metrics.spec.ts
[OK] 代码清单33-5: 复刻工程的 2 条组件测试 | lab/ch33/summary-delivery-check/src/app/summary-table.spec.ts | 工程文件逐字节全等（33 行，含注释） | 对照: 工程文件 …\lab\ch33\summary-delivery-check\src\app\summary-table.spec.ts
SUMMARY: 4/5 带源围栏逐字命中, mismatch=1
```
（完整输出：`_work/p220_recheck.log`，exit 2；差异行逐行诊断 `_work/p220_excerpt_diagnosis.txt`）

- **实测项 5 范围（清单 33-2/33-4/33-5 ↔ 工程文件）**：3/3 逐字节全等，**0 mismatch**。
- tag 摘录侧：
  - 33-3：16 行全部逐字命中，仅缩进改排（fnTest 在 tag 内缩进两层），零实质差异。
  - 33-1：**4 行实质差异（W5）**——3 处 writer 改写注释（tag 原文为一行 `// react Promise.all 1:1：汇总失败落 error，stats 失败静默（卡面留占位）`）+ 1 处调用行缩并（tag 原文为三行折行含 `as Parameters<SummaryService["summaryGetReportSummary"]>[0]` 类型断言）。tag 原文摘录见 W5。

## 6. 表 33-1 各行走查命令复跑结果回填（实测项 6）

| 行 | 检查项 | 实测臂回填 |
| --- | --- | --- |
| 1 | 25 条业务路由可达 | 运行实录不可行（无后端，见第 7 行下 W6）。静态核：tag `app.routes.ts` 实核 28 条 `path:` 条目、`git grep "loadChildren\|loadComponent" v0.1.2-20261215 -- src/` **零命中**（全部直挂，无懒加载）。28 与正文「25 条业务」计数口径差见 W7。grep 原文已录 `_work/routes_static.log` |
| 2 | 合同增改删走查（M02.F01） | 需真后端；延用 lab/ch31 README 已录 4 步走查（tag 实码走查口径），本工程不复跑 |
| 3 | 基础数据与检测能力（M04/M06） | 同上，延用 lab/ch31 README 已录走查 |
| 4 | 汇总页双地址渲染（M05.F01.I02） | 静态核：tag `src/app/pages/summary-page.ts` 与 `dashboard-page.ts` 均只渲染 `SummaryListComponent`（两 wrapper 源码全文已录 `_work/routes_static.log`），/summary 与 /dashboard 同页成立；渲染无报错需运行时，实测不可行（W6） |
| 5 | 七阶段正向推进（M03） | 需真后端；延用 lab/ch32 README 已录回执口径，本工程不复跑 |
| 6 | 非正向路径 | 同上，延用 lab/ch32 README 已录 3 条拒绝路径口径 |
| 7 | 纯函数单测 | 实测 **3 条通过**（4.1，EXIT 0） |
| 8 | 组件测试 | 实测 **2 条通过**（4.2，EXIT 0；等价命令见 W2） |
| 9 | 测试基座核对 | 静态核 tag angular.json test 目标实录：builder `@angular/build:unit-test`、`reporters: ["default", "tests/fnReporter.mjs"]`、`setupFiles: ["tests/setup.ts"]`、`runnerConfig: vitest.bridge.config.ts`、include `**/*.spec.ts` 等——与正文 33.4 描述（reporters 与 setupFiles、fn-ID 自定义 reporter）一致；`tests/fnReporter.mjs` 在 tag 内实存 |
| 10 | 生产构建 | 实测 **EXIT 0**（4.5） |
| 11 | 产物与哈希文件名 | 实测 main/styles 均带内容哈希（4.5） |
| 12 | 构建预算 | 输出零预算警告行（4.5）；工程与 tag 的 angular.json 均无 budgets 段 |
| 13 | 类型检查 | 实测 **EXIT 0**（4.4） |
| 14 | M05 五标记对回 tag | `git grep -n "M05.F01" v0.1.2-20261215 -- src/` 原文录 `_work/routes_static.log`：I01/I02/I03/I04/I06 五编号全部命中（summary-list.ts L71/L148/L178/L231/L465 与 spec 多处），与 case-anchor-report-ch031-035.md 第 5 章速查表逐条一致 |
| 15 | 表 29-4 路线行对账 | 锚点三方对账 GREEN（case-anchor-report-ch031-035.md）：ch33 绑 5 fn、fn×path 5/5 核销、source_paths 1/1 存在；编号、路径、落点与本章绑定一致 |
| 16 | 验证工程记录 | 本 README 即该行核对对象 |

> **读数纪律**：本节只登记实测臂可复核的证据与输出原文；正文「本次结果/是否通过」两列是 writer 口径，实测臂不代判。运行实录类缺口汇总见 W6。

### 6.1 实测项 4：真链路探针替代口径说明

宿主无 Docker（第 24 章 24.7 节交底），随书仓不起真后端、章级验证库不新建（共享 PG 只读零新建纪律）：本工程 5 条用例全部跑静态数据档（清单 33-2 的 ROWS 常量），不连 127.0.0.1:54321 之外的任何库，本章亦无数据库依赖用例。真链路语义以案例仓 CI 为准，tag 内实存证据（`git show v0.1.2-20261215:<path>` 原文摘录）：

- `src/tests/real-chain.probe.spec.ts` 实存，文件头自述「真链路探针（REQ-2026-031 T-L0，工程设施测试——不挂业务 ID）……globalSetup 种子 + 真 :5201 + 真 JWT → 拦截器 → orval ContractsService → 真后端 /api/contracts 200 且种子行可见」。
- `tests/global-setup.ts` 实存，自述「灌种子 → 起真 nextjs :5201（已健康则复用）→ 铸真 JWT → 真服务探针 → 库身份探针。任何一步失败 fail-fast，不许降级 mock」。
- `.github/workflows/ci.yml` 实存并注释「L4 真链路起真 lab-nextjs :5201 + lab-rules :5214（global-setup 复用已健康进程）」，服务容器 `image: postgres:16-alpine`，rules 侧 `SERVER_PORT: "5214"`。
- 配套 `tests/helpers/real-chain.ts`、`tests/fnReporter.mjs`、`tests/setup.ts` 均在 tag 内实存。

## 7. 过程件索引（均在工程 `_work/`，不入库）

| 文件 | 内容 |
| --- | --- |
| extract_fences.py | 清单 33-2/33-4/33-5 围栏逐字节提取落盘（读回断言一致，exit 0） |
| npm-install.log | npm install 输出（306 packages，exit 0） |
| vitest_metrics.log | 4.1 纯函数单测完整输出（3/3，EXIT 0） |
| vitest_ngtest_table.log | 4.2 组件测试完整输出（2/2，EXIT 0） |
| vitest_probe_combined2.log | 4.3 清单 33-6 原文合并命令探针（W2 证据） |
| ts4111_probe.log | noPropertyAccessFromIndexSignature 在位时 ng build 报 TS4111 探针（W3 证据，exit 1） |
| tsc_noemit.log | 4.4 类型检查（零输出，EXIT 0） |
| build.log | 4.5 生产构建完整输出（EXIT 0） |
| p220_recheck.py / p220_recheck.log | 第 5 节对账脚本与输出（SUMMARY 4/5，mismatch=1=33-1，exit 2） |
| p220_excerpt_diagnosis.txt | 33-1/33-3 差异行逐行诊断（strip 容忍口径） |
| routes_static.log | 第 6 节静态核原文（路由 grep、M05.F01 grep、两 wrapper 源码、tag test 目标） |
