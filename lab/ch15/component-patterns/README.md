# component-patterns（lab/ch15 实测工程）

第 15 章「组件设计模式」的独立验证工程：DialogShell / DataTableShell 两个壳组件 + 演示页。
对应正文清单 15-7（dialog-shell.ts）、15-8（dialog-shell.html）、15-9（data-table-shell.ts）、15-10（app.ts）。

## 环境（实测读数，2026-12-28）

| 项 | 读数 |
| --- | --- |
| Node / npm | v24.15.0 / 11.12.1 |
| ng new | `@angular/cli@22.2.5 new component-patterns --style=scss --ssr=false --skip-git --defaults` |
| 实装版本 | @angular/core 22.3.4 / @angular/build 22.3.2 / typescript 6.0.3（zoneless 默认，依赖清单无 zone.js） |
| vitest | 手装 `^4.0.8` 口径，实装 4.1.12（ng new 22.2.5 默认 vitest ^5.0.0，已降级对齐本书口径） |
| jsdom | 30.1.3 |

## 目录结构

```
src/app/
├── shared/
│   ├── dialog-shell/        # 15.4 通用对话框壳：4 文件（.ts/.html/.scss/.spec.ts）
│   └── data-table-shell/    # 15.5 可复用表格壳：4 文件（.ts/.html/.scss/.spec.ts）
├── testing/
│   └── dialog-stub.ts       # jsdom 无 <dialog> showModal/close 的最小 stub（仅 spec 引入）
├── app.ts / app.html / app.spec.ts   # 演示页（清单 15-10）
├── app.config.ts            # ng new 生成：zoneless 默认，providers 含 provideBrowserGlobalErrorListeners + provideRouter
└── app.routes.ts
```

组件 API 清单（输入输出面，即表 15-1 的工程对照）：

| 组件 | 输入 | 输出 | 投影槽位 |
| --- | --- | --- | --- |
| `app-dialog-shell` | `open = model(false)`（`[(open)]` 双向） | `closed = output<void>()` | `[dialogTitle]` 具名 / 默认兜底 / `[dialogActions]` 具名 |
| `app-data-table-shell<T>` | `rows = input.required<readonly T[]>()`；`columns = input.required<readonly ColumnDef<T>[]>()`（列可带 `cell?: TemplateRef<{ $implicit: T }>`） | 无 | cell 模板插槽（ngTemplateOutlet 注入整行） |

## build / test 读数

| 命令 | 读数 |
| --- | --- |
| `npm run build` | `Application bundle generation complete`，Initial total 221.71 kB（transfer 60.79 kB），**EXIT=0** |
| `npm test`（vitest 4.1.12） | `Test Files 3 passed (3)`，`Tests 13 passed (13)`，**EXIT=0** |

清单↔工程逐字核对（python diff）：15-7 / 15-8 / 15-10 三件逐字一致；15-9 仅两行申报差异——`import { NgTemplateOutlet } from '@angular/common'` 与 `imports: [NgTemplateOutlet]`，即清单 15-6 注释声明的 cell 启用形态（15-9 本体为缺省形态）。

## 实测核心三条

### ① 对话框五处复制场景收敛后单点维护 —— 过（结构论证 + 可运行验证）

- 遮罩/壳 chrome 样式全工程 grep：`.dialog-shell` 与 `::backdrop` 只出现在 `shared/dialog-shell/dialog-shell.scss` 一处；演示页 app.html 无任何遮罩/壳结构标记（0 处）。收敛前叙事形态是「5 份页面目录各带一份对话框模板与遮罩样式」，工程内落盘为壳目录 1 份 + 调用页 0 份。
- 可运行验证：`dialog-shell.spec.ts` 双宿主对照用例——HostA（标题+正文+按钮齐全）与 HostB（内容不同、无 dialogActions）各自渲染后，壳 chrome 每宿主恰好 1 份（1 dialog / 1 header / 1 .dialog-body / 1 footer），遮罩标记 0 处。改壳 scss 一处（如 header 色、遮罩浓度）两个宿主同时生效：标题色经 `header { color }` 继承到投影内容，遮罩经 `::backdrop` 生效，调用方不写任何标题/遮罩样式。

### ② 三条 API 设计约束在 shell 组件上的可执行性 —— 过（input/output/model 面）

- 单一职责：DialogShell 对外只有 `open`（model）+ `closed`（output）两个名字，showModal/close 命令式调用收在 constructor 的 effect 一处（`private readonly dialogEl`，模板与父组件不触碰 DOM）；DataTableShell 只有 `rows`/`columns` 两份输入，无输出无业务字段。
- 输入输出面最小且命名一致：两壳输入输出合计 5 个成员，全部 input()/output()/model() 函数式声明，无 host 元素属性、无全局状态。
- 状态与样式不外泄：open 是壳内唯一开关（改一处标题样式/遮罩样式仅在壳 scss 一处，见①）；泛型 T 由调用方声明，壳内零业务类型。
- 编译期防错实测：把 app.ts 列定义 `field: 'name'` 故意拼成 `'nmae'` 后 `npm run build` → `TS2322: Type '"nmae"' is not assignable to type '"id" | "name" | "status"'`，指向 `field: keyof T & string`，**EXIT=1**；还原后 EXIT=0。

### ③ 内容投影 select 投影与 ng-template 插槽行为读数 —— 过

- `select="[dialogTitle]"` / `select="[dialogActions]"` 按属性选投：HostA 三槽各就各位（header 含标题、footer 含按钮）；HostB 无属性正文只落默认兜底槽，header 中不出现（断言 `not.toContain`）。
- ng-template 插槽（DataTableShell cell）：调用方 `viewChild.required` 拿到 `#statusCell` 模板挂到 `ColumnDef.cell` 后，该列 3 行全部改走调用方模板渲染（`.badge` ×3，文本 `● 在库` / `○ 借出` / `● 在库`），`$implicit` 注入的是整行对象；缺省列仍按 field 直接显示字段值。
- 泛型复用对照：换 StockItem 行类型（SKU/数量列），壳模板一行不改，渲染 2 行 4 格正确。

## effect + viewChild.required 首跑时机（MANIFEST 实测第 4 项）

- `ng serve`（端口 4215）：bundle complete、HTTP 200，serve 日志 0 ERROR / 无 NG0951 / 无 NG0912；组件首渲染（open=false，effect 首跑）无早读报错。
- 交互开合的逐拍断言由 spec 覆盖（jsdom 无真实 top layer，点击路径等价验证）：初始 effect 首跑两分支都不触发（close 调用 0 次，closedCount=0）；open.set(true) → dialog.open=true；再 false → close 1 次、closed 通知父组件 1 次。

## jsdom 与 <dialog> 的边界（读数如实记录）

- jsdom 30.1.3 探针：`typeof dialog.showModal === 'undefined'`、`typeof dialog.close === 'undefined'`（未实现）；`open` 属性反射 attribute 正常，dispatchEvent 正常。
- 规避方式：`src/app/testing/dialog-stub.ts` 装 `HTMLDialogElement.prototype` 最小 stub——showModal 置 open 属性；close 先移除 open 再派发 close 事件（与真实浏览器同序，保证 Esc 链路与守卫路径断言不失真）。仅 spec 引入，不入组件代码。
- showModal 重复调用防护：open 同值重写后 `vi.spyOn(HTMLDialogElement.prototype, 'showModal')` 计数恰为 1（effect 信号未变不重跑 + `!dialog.open` 守卫双保险）。

## Esc 关闭链路读数（MANIFEST 实测第 5 项）

`close()` → close 事件 → 壳 `onClosed()`：`open.set(false)` + `closed.emit()` → 父组件 `(closed)` → `onDialogClosed()` 把 `selectedId` 撤回 null。spec 断言：链路走完后宿主 `open()===false`、`closedCount===1`；演示页 spec 断言 `selectedId()` 回 null、`dialogVisible()` 回 false。真实浏览器 Esc 的时序（先移除 open 再派发事件）由 stub 同序模拟，effect 重跑时 `dialog.open` 已为 false，守卫不重复 close，不形成事件循环。

## 收敛前后目录对照（MANIFEST 实测第 6 项）

- 收敛前（叙事设定）：5 份页面目录 ×（各自对话框模板 + 遮罩样式）≈ 模板/样式文件 10 份级。
- 收敛后（本工程实测文件数）：壳目录 2 个共 8 文件（每壳 .ts/.html/.scss/.spec.ts 四件）；调用页 app.html 1 份，含壳调用 2 处、壳结构 0 处；全工程壳样式文件 2 份（dialog-shell.scss / data-table-shell.scss），遮罩样式 1 处。
- `npm test`：两壳 spec 13/13 通过（dialog-shell 7 项、data-table-shell 3 项、演示页 3 项）。

## 已知申报差异（对正文清单）

1. data-table-shell.ts：+NgTemplateOutlet import 与 imports 字段（清单 15-6 注释声明的启用形态；15-9 其余逐字）。
2. data-table-shell.html：工程版把清单 15-6 注释中的 cell 分支启用为真实代码（`@if (col.cell)` + ngTemplateOutlet），缺省分支逐字同口径；循环字段按锚位组统一 field/title。
3. app.spec.ts 为实测臂按新 app.html 重写（ng new 生成的样板 spec 检查 `title` 属性，已随演示页替换）。
4. ng new 22.2.5 生成的 app.scss 随 15-10 权威形态（无 styleUrl）移除；app.config.ts / app.routes.ts 保留 ng new 原样。
