# lab/ch31/crud-signal-forms-demo — Signal Forms 迁移对照验证工程

xr-know-035《Angular 书》第 31 章对照工程（本书补齐项）。冻结 tag 案例仓（lab-management-system-angular，v0.1.2-20261215，rev `c49e8638`）的合同弹窗用模板驱动写法（`FormsModule` + `[(ngModel)]`），未使用 Signal Forms——tag 内全文检索 `forms/signals` 零命中（取证见第 5 节）。本工程把第 16 章的三个写法（`form()` 建模型、`[formField]` 绑控件、schema 挂校验）在合同大表单上各做一遍，对照 tag 形态给出迁移前后行为差异。

## 1. 运行环境（盘上实测口径）

| 项 | 实测值 |
| --- | --- |
| Node | v24.15.0 |
| @angular/forms / core | 22.3.4（package.json 记 `^22.3.0`，沿 lab/ch16 判例） |
| @angular/build / cli | 22.3.2 |
| vitest | 5.1.2（`@angular/build:unit-test` builder 内嵌，jsdom 31.3.0） |
| TypeScript | ~6.0.2 |

版本口径差异（chapter exec 记 `@angular/forms ^22.2.0`、`vitest ^4.0.8`）见工程根 `_WORK-W申报.md` W4。Signal Forms「截至 Angular v22.x」口径两版一致。对照工程不发真实请求，未引 @angular/material（围栏模板用原生 input/select，Material 是 tag 侧行情）。

## 2. 实测八项清单

| # | 实测项 | 结果 |
| --- | --- | --- |
| 1 | `npm run build` | **EXIT 0**（Initial total 189.60 kB，见 4.1 输出原文） |
| 2 | 清单 31-13 校验命令（实测等价命令，见 W2） | **EXIT 0，4 用例全过**（见 4.2 输出原文） |
| 3 | 清单 31-11 ↔ `src/app/contract-form.ts` 逐字对照 | 除 2 处申报偏差（W1）外逐字一致（见第 6 节 #11） |
| 4 | 清单 31-12 ↔ `src/app/contract-form.html` 逐字对照 | **逐字一致**（省略注释行按围栏原文保留） |
| 5 | tag 侧 10 处 source= 围栏 P220 全量复核 | **0 mismatch**（本臂机验，超出抽验 3 处要求；writer 已比对过一遍） |
| 6 | 合同模块 4 步走查记录 | tag 实码走查口径（P005 转写，非运行实录），见 7.1 |
| 7 | 基础数据 4 步走查记录 | 同上，见 7.2 |
| 8 | 检测能力 4 步走查记录 | 同上，见 7.3 |

对账工具：`_work/p220_recheck.py`（确定性脚本，输出 `_work/p220_recheck.log`）。

## 3. 工程结构

```
src/app/
├── contract-form.ts       # 清单 31-11：ContractBody 17 字段 + form() schema（6 required + 1 maxLength 32）
├── contract-form.html     # 清单 31-12：[formRoot] 装配 + [formField] + touched()/invalid()/errors() 回显
├── contract-form.spec.ts  # 清单 31-13 指定规格文件：4 用例
├── app.ts / app.html      # 装配页（挂 app-contract-form）
├── app.config.ts          # zoneless，无 HttpClient（对照工程不发真实请求）
└── …
```

## 4. 命令与输出原文

### 4.1 构建

```
$ npm run build
✔ Building...
Initial chunk files | Names         |  Raw size | Estimated transfer size
main-6T3CONVU.js    | main          | 189.38 kB |                53.11 kB
styles-OFJMD3IZ.css | styles        | 228 bytes |               228 bytes
                    | Initial total | 189.60 kB |                53.34 kB
Application bundle generation complete. [2.595 seconds] - 2026-12-29T04:48:46.847Z
Output location: ...\dist\crud-signal-forms-demo
```
（完整输出：`_work/build.log`；exit code 0）

### 4.2 规格文件测试（清单 31-13）

清单 31-13 原文命令 `npx vitest run src/app/contract-form.spec.ts` 在 `@angular/build:unit-test` 体系下不能直接执行——vitest 裸跑没有 Angular 编译层（实测在 lab/ch16 同体系工程里同样报 `No test files found`）。实测等价命令由 builder 内嵌同一 vitest（5.1.2）执行、且同样只跑本规格文件：

```
$ npx ng test --no-watch --include=src/app/contract-form.spec.ts
RUN v5.1.2 .../crud-signal-forms-demo
  ✓ ContractForm（lab/ch31 实测：清单 31-11/31-12/31-13 口径）(4)
    ✓ 装配：form() 建模 + [formRoot] 装配，input 与 select 渲染就位
    ✓ 无效提交不执行：action 不被调用、submit() 返回 false，6 个必填字段全部标记已触碰
    ✓ 必填回显条数：6 条 required 文案逐字浮现（31.7「6 条必填文案同时浮现」句）
    ✓ maxLength 触发：33 字符报错、32 字符放过，错误经 touched 链路回显
  Test Files  1 passed (1)
       Tests  4 passed (4)
```
（完整输出：`_work/vitest_contract-form.log`；exit code 0）

行为对照实测要点：

- **无效提交不执行**：submit() 对无效表单返回 false、传入的临时 action 未被调用（31.7「无效时 action 不执行」句的实测落地）。注记：`form()` 未挂 action 时直接 `submit()` 会抛 NG01915，规格文件以第二参传临时 action 验证（W3）。
- **6 条必填文案**：`markAsTouched()` 根级联后，6 个 required 字段各出 1 条错误、文案与 schema 逐字一致（合同编号必填/委托单位必填/项目名称必填/施工单位必填/见证单位必填/见证人必填）。tag 形态下同样空表单提交会发出请求、由后端报错——对照差异见第 31.7 节。
- **maxLength**：33 字符触发 `maxLength` 错误并回显「合同编号最多 32 个字符」，恰好 32 字符放过。

## 5. tag 围栏取证命令与输出原文

取证基线（命令在案例仓根执行）：

```
$ git -C <案例仓> rev-parse v0.1.2-20261215
c49e86381d2419ae979e222b0f9c59aeb022c2e8
```

三组代表性取证（其余见 `_work/p220_recheck.log` 全量对账）：

```
$ git show v0.1.2-20261215:src/app/features/contracts/contracts-list.ts | grep -n "M02.F01\|askDelete"
1:// M02.F01 合同管理 — 列表 + MatDialog 弹窗（新建/编辑）+ 行内删除。移植自
78:          <!-- @entry M02.F01.I02 新建合同按钮 -->
79:          <button mat-button (click)="openCreate()" data-fn="M02.F01.I02">
137:                <tr data-fn="M02.F01.I01">
149:                    <button mat-button (click)="openEdit(c)">编辑</button>
153:                      (click)="askDelete(c)"
154:                      data-fn="M02.F01.I03"
471:      <!-- @entry M02.F01.I02 表单内保存（新建/编辑共用同一按钮） -->

$ git show v0.1.2-20261215:src/app/features/contracts/contracts-list.ts | sed -n '150,158p'
                    <button
                      mat-button
                      class="danger"
                      (click)="askDelete(c)"
                      data-fn="M02.F01.I03"
                    >
                      删除
                    </button>

$ git grep -n "forms/signals" v0.1.2-20261215
（零命中，exit 1 —— tag 实码未使用 Signal Forms，「本书补齐项」口径的盘上证据）
```

## 6. 与正文清单的逐字对照记录

12 处带 source 围栏逐条对账（脚本 `_work/p220_recheck.py`，逐行子序列比对、省略行显式跳过）：

| 清单 | source | 对照对象 | 结果 |
| --- | --- | --- | --- |
| 31-1 | src/app/app.routes.ts | tag | 逐字一致（11 行） |
| 31-2 | src/app/features/contracts/contracts-list.ts | tag | 逐字一致（31 行） |
| 31-3 | src/app/features/contracts/contracts-list.ts | tag | 逐字一致（38 行） |
| 31-4 | src/app/features/contracts/contracts-list.ts | tag | 逐字一致（16 行） |
| 31-5 | src/app/pages/models-page.ts | tag | 逐字一致（22 行） |
| 31-6 | src/app/features/dicts/category-dict-list.ts | tag | 逐字一致（32 行） |
| 31-7 | src/app/features/inspection-capability/inspection-capability-list.ts | tag | 逐字一致（13 行） |
| 31-8 | src/app/features/inspection-capability/parameter-standard-link-dialog.ts | tag | 逐字一致（29 行） |
| 31-9 | orval.config.ts | tag | 逐字一致（23 行） |
| 31-10 | src/api/rules-dispatch.ts | tag | 逐字一致（31 行） |
| 31-11 | lab/ch31/…/contract-form.ts | 本工程 | 除 2 处申报偏差（W1）外逐字一致（45 行） |
| 31-12 | lab/ch31/…/contract-form.html | 本工程 | 逐字一致（21 行，省略注释按原文保留） |

清单 31-13 为命令型围栏（无 source），对照记录见 4.2。W1 偏差原文（围栏 → 工程文件实际行）：

```
import { form, required, maxLength } from "@angular/forms/signals";
→ import { FormField, FormRoot, form, required, maxLength } from "@angular/forms/signals";
（decorator 内另补一行：imports: [FormField, FormRoot],）
```

## 7. 三模块 CRUD 走查记录（tag 实码走查口径）

口径交底：以下 3 组走查为 **tag 实码代码走查**（P005：按 v0.1.2-20261215 源码逐步核对），非本工程运行实录——对照工程只承载 Signal Forms 校验面，tag 案例应用与后端未在本臂起服。每步标注代码依据。

### 7.1 合同模块（M02.F01，4/5 子项已上线中的 3 个）

| 步 | 操作 | 代码依据 |
| --- | --- | --- |
| 新建 | 新建按钮进弹窗，填必填项保存，列表刷新 | `openCreate()`（L325）→ 弹窗 `submit()` 走 `contractsCreateContract`；成功 `ref.close(true)` 后主列表重拉 |
| 编辑 | 行内编辑按钮进同一弹窗，改字段保存 | `openEdit(c)`（L329）进同一 MatDialog，`submit()` 走 `contractsUpdateContract(id, body)` |
| 删除 | 删除按钮出确认弹窗，确认后行消失 | `askDelete(c)`（L344）确认后调删除接口；**注意：M02.F01.I03 标记挂在删除按钮**（L154），见第 8 节交底 |
| 取消 | 弹窗取消按钮关闭，列表无变化 | MatDialog 关闭返回值非 true，列表不动 |

### 7.2 基础数据（M04.F06-F09，四类码表共用 category-dict-list.ts）

| 步 | 操作 | 代码依据 |
| --- | --- | --- |
| 新建 | 左树选中检测项目，新建填名称保存，计数徽标加一 | 左树叶节点挂码表条目计数（组件树分组段 L474 起）；新建走 `resource.create`（M04.Fxx.I02 标记段 L670-673），编码留空由后端 coerce 生成 |
| 编辑 | 行内编辑改名称保存 | `openEdit(item)`（L251）→ `resource.update(code, …)`，code 寻址 |
| 删除 | 在确认弹窗里点确认，条目消失 | `askDelete(item)`（L259）确认弹窗 |
| 取消 | 弹窗取消关闭，计数不变 | 弹窗取消不调接口 |

（拖拽排序属扩展行为：`drop($event)`（L229）把受影响各行 sortOrder 并行 PUT，code 寻址持久化。）

### 7.3 检测能力（M06，页面/路由/标记在 tag 内均检得到，状态口径沿 31.2 节）

| 步 | 操作 | 代码依据 |
| --- | --- | --- |
| 新建 | 检测项目页新建，表单里选检测专项编码保存，左树计数加一 | FN_CREATE 映射：objects 单列 `M06.F02.I02`（L102），specialties 与列表共用 `M06.F01.I01`（L101，易误读细节沿 31.5 节） |
| 编辑 | 行内编辑，改名称保存 | 映射表 + 行内编辑路径（FN_ID 段 L94-111） |
| 删除 | 确认弹窗确认，条目移除 | 组件删除分支（askDelete 同款模式） |
| 取消 | 关联弹窗关闭，已关联集合不变 | `parameter-standard-link-dialog.ts`：`toggle()`（L159）仅在点击时调 link/unlink 接口并回调 `onChanged()`（L183）；关闭弹窗不动已关联集合 |

## 8. tag 实码未实现项与偏离交底（如实，禁杜撰）

1. **M02.F01.I03 挂点**：exec/case-anchor-report 速查表称「行内编辑」；tag 实码 L153-154 该标记挂在**删除按钮**（askDelete）。正文已按实码写（正文口径：行内的删除按钮标 M02.F01.I03，编辑按钮无独立标记）。
2. **handoff fn 名称偏差**：handoff 记 I02=合同详情、I03=创建合同，与实码不符（实码 I02=新建/保存共用、I03=删除）；正文按实码口径。
3. **report-name-link-dialog.ts 目录**：实码位于 `src/app/features/report-names/`（非 inspection-capability/ 目录）；正文未给目录前缀，不误导。
4. **FN_CREATE 共用编号**：specialties 新建与列表共用 M06.F01.I01（实码 L101），未套用行级标记直觉。
5. **tag 实码未实现 Signal Forms**：合同弹窗为 `FormsModule` + `[(ngModel)]`，必填仅弹窗文案「带 * 字段必填」，submit() 无前置校验；本工程 Signal Forms 实现为**本书补齐项**（正文 31.7 已交底）。

## 9. 已知偏差申报（W）

见工程根 `_WORK-W申报.md`（4 条：W1 清单 31-11 缺 imports、W2 清单 31-13 命令形态、W3 NG01915 注记、W4 依赖版本口径）。本工程零改正文，全部差异以申报承载。

## 10. 复跑指引

```
npm run build                                        # EXIT 0
npx ng test --no-watch --include=src/app/contract-form.spec.ts   # 4 用例（清单 31-13 等价实测命令）
python _work/p220_recheck.py                          # 12 围栏对账，0 mismatch
```
