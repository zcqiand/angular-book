# lab/ch32/flow-engine-demo — 七阶段流程引擎教学复刻验证工程

xr-know-035《Angular 书》第 32 章验证工程（本书补齐项，正文 32.8 节口径）。状态值与中文文案对照冻结 tag 案例仓（lab-management-system-angular，v0.1.2-20261215，rev `c49e8638`）的 `src/app/lib/flow-labels.ts` 与 `src/api/endpoints/model/flowStatus.ts`，逐值一致；状态机三件套（清单 32-16 / 32-17 / 32-18）为教学复刻，不承担案例取证。

## 1. 运行环境（盘上实测口径）

| 项 | 实测值 |
| --- | --- |
| Node | v24.15.0 |
| @angular/core / common | 22.3.4（package.json 记 `^22.3.0`，沿 lab/ch16、ch31 判例） |
| @angular/build / cli | 22.3.2 |
| vitest | 4.1.12（chapter exec 记 `^4.0.8`，实装在区间内；显式 devDependency，非 builder 内嵌） |
| TypeScript | 6.0.3（`~6.0.2`） |

版本口径差异（exec 记 `@angular/* ^22.2.0`、`@angular/material ^22.2.5`）见工程根 `_WORK-W申报.md` W1。本工程状态机为纯 TS 模块，未引 Material；markdown-it/katex（报告预览渲染）仅挂案例仓 lab 宿主，未进入本工程依赖。

## 2. 实测八项清单

| # | 实测项 | 结果 |
| --- | --- | --- |
| 1 | `npm run build` | **EXIT 0**（Initial total 102.72 kB，见 4.1 输出原文） |
| 2 | 清单 32-18 命令原文 `npx vitest run src/app/flow-machine.spec.ts` | **原文命令直接可跑，12/12 全过 EXIT 0**（见 4.2；规格文件纯 TS，无 Angular 编译层依赖，与 ch31 W2 情形相反） |
| 3 | 清单 32-16 ↔ `src/app/flow-machine.ts` 逐字对照 | **逐字一致**（45 行，0 省略段，脚本机验） |
| 4 | 清单 32-17 ↔ `src/app/flow-guards.ts` 逐字对照 | **逐字一致**（67 行，0 省略段，脚本机验） |
| 5 | tag 侧 15 处 source= 围栏全量复核 | **0 mismatch**（脚本机验，超出「抽验 ≥3 处」要求；writer 侧另比对过一遍） |
| 6 | 图 32-1 边数对照状态机表 | 7 正向边 + 4 退回边逐边一致（mermaid 边逐一对照 NEXT_STAGE/PREV_STAGE 键） |
| 7 | 练习 4 条（正文 32.10） | **4/4 完成**，结果各记 1 行（见 4.3） |
| 8 | MANIFEST 偏离交底 7 条实码复核 | ②「时间线无高亮」、⑦「withdraw 契约在册页面未用」本臂 grep 实锤（见第 6 节）；其余 5 条沿 frag MANIFEST 口径，零新增正文失实 |

对账工具：`_work/p220_recheck.py`（确定性脚本，输出 `_work/p220_recheck.log`）。

## 3. 工程结构

```
src/app/
├── flow-machine.ts        # 清单 32-16：Stage 8 值、STAGE_LABELS、NEXT_STAGE 7 边、PREV_STAGE 4 边、FlowActionName 三值
├── flow-guards.ts         # 清单 32-17：ReceiptRow/FlowReceipt 类型、guardSubmit 按阶段分派、apply() 提交与退回分支
├── flow-machine.spec.ts   # 清单 32-18 指定规格文件：12 用例
├── app.ts                 # 装配页：渲染七阶段状态链（给 ng build 一个真实消费方）
└── app.config.ts          # zoneless，无 HttpClient（状态机守卫全在本地）
```

回执对象 7 字段（id/ok/message?/from/to?/at/operator）与案例仓 act 逐单回执对应，规格文件用例 12 验证成功回执无 message、失败回执带 message 不带 to。

## 4. 命令与输出原文

### 4.1 构建

```
$ npm run build
Initial chunk files | Names         |  Raw size | Estimated transfer size
main-Q66ZIB4G.js    | main          | 102.63 kB |                30.91 kB
styles-5G3UFIZF.css | styles        | 241 bytes |               241 bytes

                    | Initial total | 102.72 kB |                31.00 kB

Application bundle generation complete. [1.456 seconds] - 2026-12-29T05:00:57.231Z
```
（完整输出：`_work/build.log`；exit code 0，零 WARNING——styles.css 注释已按 CSS 语法 `/* */` 书写后重跑确认）

### 4.2 规格文件测试（清单 32-18 原文命令）

```
$ npx vitest run src/app/flow-machine.spec.ts
 RUN  v4.1.12 .../lab/ch32/flow-engine-demo
 Test Files  1 passed (1)
      Tests  12 passed (12)
   Start at  13:00:25
   Duration  230ms (transform 38ms, setup 0ms, import 54ms, tests 8ms, environment 0ms)
```
（verbose 逐用例输出：`_work/vitest_flow-machine_verbose.log`；exit code 0）

12 用例覆盖：状态枚举 8 值文案、正向链 7 边、退回映射 4 边、正向链 7 次 submit 全程推进、终态拒绝（message=已到终态）、接样/分配/录入三段守卫逐条拦、报告四阶段退回一阶、无退回目标拒绝、withdraw 同走退回映射、回执字段逐项对应。

### 4.3 练习结果（正文 32.10，各记 1 行）

1. 练习 1：删守卫 data_entry 分支 recordCount 判断后，清单 32-18 命令 **1 用例失败**（「录入守卫：尚无检测记录（recordCount=0）被拦」，守卫返回 `[]` 期望 `['尚无检测记录']`，失败回执无 message）；探针证实 recordCount=0 的单据被放行、submit 推进到 review（**状态已变化**）。日志：`_work/vitest_ex1.log`（失败原文）与 `_work/vitest_ex1_probe.log`。
2. 练习 2：guardSubmit 接样阶段补「合同编号长度不足（至少 8 位）」前置，`contractId="HT-1"` 触发失败回执原文「合同编号长度不足（至少 8 位）」；补足 8 位后守卫放行返回 `[]`。日志：`_work/vitest_ex2.log`（2/2）。
3. 练习 3：退回映射 issuance 目标改 archived 后，发放阶段退回一次直达 archived（跳过 approval）；对照图 32-1，这张单据能走的两条路 = **submit 走 archived→completed（归档完成）** 与 **return 走 archived→issuance（退回发放）**。日志：`_work/vitest_ex3.log`（2/2）。
4. 练习 4：同一组 3 条记录，倒序比较器首条 = 10:00 的 return 记录、正序（`a.at.localeCompare(b.at)`）首条 = 08:00 的 submit 记录，**首条差异在第 1 条**。日志：`_work/vitest_ex4.log`（2/2）。

练习副本工程由 `_work/build_exercises.py` 生成于 `_work/exercises/ex1..ex4`（不动正式区文件）。

## 5. tag 围栏取证命令与输出原文

取证基线（命令在案例仓根执行）：

```
$ git -C <案例仓> rev-parse v0.1.2-20261215
c49e86381d2419ae979e222b0f9c59aeb022c2e8
```

三组代表性取证（15 处 tag 围栏全量对账见 `_work/p220_recheck.log`）：

```
$ git show v0.1.2-20261215:src/app/lib/flow-labels.ts | grep -n "receiving\|completed"
  receiving: "接样中",
  completed: "已归档",

$ git show v0.1.2-20261215:src/app/features/reports/report-phase-page.ts | grep -n "PREV_STAGE\|receiptsActFlow"
const PREV_STAGE: Record<PhaseStage, FlowStatus> = {
        return this.api.receiptsActFlowReview(req);
        return this.api.receiptsActFlowApprove(req);
        return this.api.receiptsActFlowIssuance(req);
        return this.api.receiptsActFlowArchived(req);
        prevStageLabel: FLOW_STAGE_LABELS[PREV_STAGE[this.stage()]] ?? "上一环节",
        （……submit 与 return 两条调用路径各命中一组 4 端点分派……）

$ git grep -rn "withdraw" v0.1.2-20261215 -- src/app/features src/app/pages
（零命中，exit 1 —— 契约第三动作页面层无调用点；命中仅在 src/api/endpoints/model/flowAction.ts，
 「契约在册，页面未用」口径的盘上证据，表 32-2 第三档）
```

## 6. 偏离交底实码复核（MANIFEST 第八节 7 条）

1. 复核②：`git grep -in "badge\|current\|active\|highlight" v0.1.2-20261215 -- src/app/features/receipts/receipt-detail.ts` **零命中**——实码无「当前阶段节点高亮」，正文只写五类字段渲染，口径成立。
2. 复核⑦：withdraw 页面层零命中（见第 5 节第三组）——「契约在册，页面未用」口径成立。
3. 其余 5 条（I02 实码语义、I02 废弃标记、I08/I11 不绑、分配页无推进按钮）属 fn-ID 绑定口径，frag MANIFEST 已交底，正文与围栏 17/17 逐字对账未发现新增失实。

## 7. 与正文清单的逐字对照记录（P220 回执）

17 处带 source 围栏逐条对账（脚本 `_work/p220_recheck.py`，逐行子序列比对、显式省略行作为通配段）：

| 清单 | source | 对照对象 | 结果 |
| --- | --- | --- | --- |
| 32-1 | src/app/lib/flow-labels.ts | tag | 逐字一致（16 行，全文） |
| 32-2 | src/app/app.routes.ts | tag | 逐字一致（12 行） |
| 32-3 | src/app/features/receipts/receipts-list.ts | tag | 逐字一致（35 行，1 处显式省略段） |
| 32-4 | src/app/features/receipts/receipts-list.ts | tag | 逐字一致（25 行） |
| 32-5 | src/app/features/receipts/receipts-list.ts | tag | 逐字一致（7 行） |
| 32-6 | src/app/features/task-assignment/task-assignment-list.ts | tag | 逐字一致（16 行） |
| 32-7 | src/app/features/task-assignment/task-assignment-list.ts | tag | 逐字一致（13 行） |
| 32-8 | src/app/features/task-assignment/task-assignment-list.ts | tag | 逐字一致（11 行） |
| 32-9 | src/app/features/data-entry/data-entry.ts | tag | 逐字一致（24 行，1 处显式省略段） |
| 32-10 | src/app/features/data-entry/models/registry.ts | tag | 逐字一致（22 行，1 处显式省略段） |
| 32-11 | src/app/pages/report-review-page.ts | tag | 逐字一致（29 行，全文） |
| 32-12 | src/app/features/reports/report-phase-page.ts | tag | 逐字一致（22 行，1 处显式省略段） |
| 32-13 | src/app/features/reports/report-phase-page.ts | tag | 逐字一致（30 行） |
| 32-14 | src/app/features/receipts/receipt-detail.ts | tag | 逐字一致（27 行） |
| 32-15 | src/app/features/receipts/receipt-detail.ts | tag | 逐字一致（4 行） |
| 32-16 | lab/ch32/flow-engine-demo/src/app/flow-machine.ts | 本工程 | **逐字一致**（45 行） |
| 32-17 | lab/ch32/flow-engine-demo/src/app/flow-guards.ts | 本工程 | **逐字一致**（67 行） |

清单 32-18 为命令型围栏（无 source），原文命令实测结果见 4.2。本工程与正文围栏零偏差，无 W1 类（围栏→工程文件）申报。

## 8. 已知偏差申报（W）

见工程根 `_WORK-W申报.md`（3 条：W1 依赖版本口径、W2 偏离交底实码复核留档、W3 ex1 副本工程预期失败）。本工程零改正文，全部差异以申报承载。

## 9. 复跑指引

```
npm run build                                        # EXIT 0
npx vitest run src/app/flow-machine.spec.ts          # 12 用例（清单 32-18 原文命令）
python _work/p220_recheck.py --chapter <chapter-032.md> --repo <案例仓> --labroot <code/angular-book>
                                                     # 17 围栏对账，0 mismatch
```
