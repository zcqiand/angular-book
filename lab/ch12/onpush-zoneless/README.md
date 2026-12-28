# lab/ch12/onpush-zoneless 实测记录

第 12 章「变更检测：OnPush 策略与 zoneless 应用」实测工程。抖动组件改造前（list-jitter）与改造后（list-onpush）两版对照，共用 `CdCounterService` 重绘计数。

## 环境读数

- Node v24.15.0 / npm 11.12.1
- ng new 生成（@angular/cli@22）：`@angular/*` ^22.3.0、TypeScript ~6.0.2、**vitest ^5.0.0（生成值）→ 按书稿口径手装 vitest@^4.0.8（实际安装 4.1.12）**
- 测试执行：`npx ng test --watch=false`（builder=`@angular/build:unit-test`，vitest v4.1.12，TestBed 默认 zoneless）
- 构建：`npx ng build` EXIT=0（Initial total 205.65 kB）

## ng new 生成值（正文未抄写，按实测记录）

`src/app/app.config.ts`（v22.3.0 生成原文）：

```ts
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes)
  ]
};
```

- providers **无任何变更检测相关条目**：无 `provideZonelessChangeDetection()`、无 `provideZoneChangeDetection()`，zoneless 为框架默认，无须显式声明。
- 依赖中**无 zone.js**；`main.ts` 直接 `bootstrapApplication(App, appConfig)`。
- 生成组件（app.ts）**未写 `changeDetection` 元数据**（即 Default 策略）——官方 zoneless 指南称 OnPush「not required, but recommended」，正文「Angular 22 新项目默认采用 OnPush 策略」的口径与生成值不符，差异申报见回执。

## 验收第 1/2 步：改造前后重绘次数对照（TestBed zoneless 模拟）

TestBed 默认即 zoneless（官方文档口径），事件调度的检查轮经 `await fixture.whenStable()` 冲刷，等价于真实浏览器中事件→调度→检查的链路。

| 步骤 | 操作 | 改造前（list-jitter，Default） | 改造后（list-onpush，OnPush） |
| --- | --- | --- | --- |
| 首渲染 | createComponent + detectChanges | getter 执行 1 次，计数 **1** | 读数 **0**（computed 派生不登记） |
| 无关移动 | 归零后 5 次 mousemove（改造前）/ 10 次（改造后），逐次 whenStable | 每次事件 +1，计数 **5** | 读数恒 **0** |
| 无通知的手动检查 | detectChanges ×3 / 裸 ApplicationRef.tick() | 读数 **0**（zoneless：无通知的检查轮不抵达 Default 组件） | 读数 **0** |
| 搜索输入 | input 事件 1 次 | 读数 **1**，视图按 keyword 过滤 | 读数 **1**，视图刷新 |

结论：无关鼠标移动下，改造前「每次事件=一轮检查=一次 getter 现算=一次重绘」，读数随移动次数同步增长；改造后读数只在事件入口（onKeyword 的 bump）推高，无关移动读数不动。两版读数的差距即抖动消除的量化对照。

模拟口径说明：真实浏览器中 mousemove 事件逐个到达（各占一个宏任务），每起事件安排一轮检查；TestBed 以逐事件 `whenStable()` 复现该节奏（5 次事件读数 5）。

## 验收第 3 步：表 12-1 触发条件清单逐条核对

| 条件 | 类别 | 实测结果 | 证据（spec 用例） |
| --- | --- | --- | --- |
| 模板读到的信号值变化 | 触发 | 通过 | `keyword.set('转子')` → detectChanges → 模板文本换为「离心转子」（list-onpush.spec 用例 1） |
| 模板事件监听（click、input 等） | 触发 | 通过 | input 事件 → 回调执行 → 读数 +1 → 视图刷新（whenStable 冲刷事件安排的检查轮，list-onpush.spec 条件 2） |
| OnPush 组件的输入引用变化 | 触发 | 通过 | `setInput('keyword','转子')` → stamp 1→2 重绘；值相同的 setInput 不重绘（echo-host.spec） |
| AsyncPipe 新值 | 触发 | 通过 | `value$.next('b')` → detectChanges → 视图刷新（管道内部 markForCheck 申请检查，cd-conditions.spec 条件 4） |
| 显式 markForCheck() | 触发 | 通过 | notify()（改字段+markForCheck）→ detectChanges → 刷新；对照：只改字段不 markForCheck → OnPush 跳过（cd-conditions.spec 条件 5 及对照） |
| 定时器回调修改普通字段 | 不触发 | 通过 | setTimeout 改字段后视图不动；OnPush 手动检查也不刷新；**默认策略组件手动检查也不刷新（zoneless 实测）**，markForCheck 后才刷新（cd-conditions.spec 条件 6 及对照） |
| 异步回调修改非信号字段 | 不触发 | 通过 | Promise.then 改字段 → 视图不动、手动检查亦不动（cd-conditions.spec 条件 7） |

7 条全部与清单口径一致。官方 zoneless 指南的「通知来源」清单（markForCheck/AsyncPipe、ComponentRef.setInput、模板读到的信号更新、模板与宿主监听回调、挂载被标记视图）与表 12-1 触发侧 5 条一一对应。

## 验收第 4 步：清单 12-4 两条用例实测结论

- 用例 1「信号写入后视图刷新」：实测通过。`keyword.set('转子')` + detectChanges → 列表只剩「离心转子」，「光学镜头」消失。
- 用例 2「输入引用未变时不重绘」：实测通过（EchoHost：OnPush + `input()` + stamp 计数）。首轮 stamp=1；`setInput` 引用变化 → detectChanges → stamp=2；输入引用未变的重复 detectChanges → stamp 保持 2（不出现 3）。
- `fixture.detectChanges()` 与 `ApplicationRef.tick()` 等价性：实测等价。信号写入标记组件为待检查后，二者都能完成视图刷新（cd-conditions.spec 等价性用例：set 后只调 tick，模板换为「离心转子」）。注意等价的范围是「刷新被标记的视图」：无任何通知时，两者都不抵达未标记组件（见上表不触发侧实测）。

## zoneless 行为表述核验（对照 angular.dev v22 zoneless 指南，2026-12-28 读取）

- 「zoneless 自 v21 起为新项目默认」：**成立**。官方原文 "Zoneless is the default in Angular v21+ so you do not need to do anything to enable it"。
- 「v20 需 provideZonelessChangeDetection()」：**成立**（迁移提示口径与官方一致）。
- 「ng new 生成的 v22 项目不引入 Zone.js」：**成立**（生成依赖无 zone.js，providers 无 zone 相关条目）。
- 「事件与信号如何调度更新」：与实测一致——模板监听回调、模板读到的信号更新均属官方通知来源；通知到达后框架安排检查，检查轮次刷新被标记的视图。
- 「OnPush 新项目默认」：**与官方口径不符**。官方称 OnPush 策略 "is not required, but it is a recommended step towards zoneless compatibility"；ng new 生成组件也不带 OnPush 元数据。zoneless 下的实际机制是「检查轮次只抵达被标记为待检查的视图」，普通策略组件在 zoneless 下同样需要通知才会刷新（本次 DefaultHost 对照实测）。正文口径建议改为「官方推荐 OnPush + zoneless 默认使检查只抵达被标记视图」，差异申报见回执。

## 工程与清单的偏离记录（实测臂申报）

1. **list-jitter.ts 一行偏离**：清单 12-6 原样写法在 getter 内直接 `this.cdCounter.bump()`（渲染期间写信号），v22 实测抛 **NG0600**（渲染期禁止信号写入），组件无法运行。工程改为 `queueMicrotask(() => this.cdCounter.bump())`（登记推迟到本轮渲染结束后的微任务），「每轮检查执行一次 getter」的语义不变。
2. **计数面板只设在 OnPush 页**（清单 12-8 原样）：若改造前页模板也读 `count()`，延迟登记推高 count 会把改造前页自身标记为待检查→再检查→再登记，形成自读自写的循环（读数持续自增）。改造前页以文字提示共用面板位置；两页读数仍同源（同一 `CdCounterService` 实例）。
3. **list-jitter.html 的 mousemove 绑定**：清单 12-6 未含 mousemove 处理方法（清单 12-1 讲解片段的 onMouseMove/lastMoveAt 未进工程件），模板以无操作监听 `(mousemove)="0"` 在容器上登记监听——事件调度检查的行为与 12.2 节叙述一致。
4. 12-7 清单件与 12-8、12-5、12-9 逐字一致；app.ts 为 12-9 逐字，app.html 装配两页。

## npm test 输出摘要

```text
RUN  v4.1.12 .../lab/ch12/onpush-zoneless

 Test Files  5 passed (5)
      Tests  21 passed (21)
```

`npx ng test --watch=false` EXIT=0；`npx ng build` EXIT=0。

## 文件布局

```text
src/app/
├── app.ts                  （清单 12-9 逐字）
├── app.html                （装配两页）
├── app.config.ts           （ng new 生成值，见上）
├── cd-counter.service.ts   （清单 12-5 逐字）
├── list-jitter/
│   ├── list-jitter.ts      （清单 12-6，getter 登记一行偏离，见偏离记录 1）
│   └── list-jitter.html    （容器级 mousemove 监听，见偏离记录 3）
├── list-onpush/
│   ├── list-onpush.ts      （清单 12-7 逐字）
│   ├── list-onpush.html    （清单 12-8 逐字，含共用计数面板）
│   └── list-onpush.spec.ts
├── echo-host.spec.ts       （清单 12-4 用例 2 实测）
└── cd-conditions.spec.ts   （表 12-1 条件 4-7 及对照、tick 等价性）
```
