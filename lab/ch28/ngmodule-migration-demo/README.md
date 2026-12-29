# ngmodule-migration-demo —— 第 28 章迁移实测工程（迁移前态）

第 28 章迁移指南的实测工程。本 README 记录迁移前态（NgModule 风格，起点 v16）的建仓、依赖装配、基线实测输出与盘点对账。迁移五步的实测记录由第二段续写（见文末「迁移五步实测记录」章节）。

实测环境与日期：2026-12-29，宿主机 Windows 11，node v24.15.0，npm 11.12.1，registry npmmirror（原仓库既有配置）。

## 版本台账（迁移前态，tag `pre-migration`）

| 项 | 实装版本 | 说明 |
| --- | --- | --- |
| @angular/core | 16.2.12 | 起点主版本 v16（正文 28.3），npm 可安装 |
| @angular/cli / @angular-devkit/build-angular | 16.2.16 | npm 可安装的 v16 最新补丁 |
| zone.js | 0.13.3 | package.json 声明 ~0.13.0，实装 0.13.3 |
| typescript | 5.1.6 | 脚手架锁定 ~5.1.3 区间内实装 |
| karma / jasmine-core | 6.4.4 / 4.6.1 | v16 默认测试链 |
| node / npm | v24.15.0 / 11.12.1 | @angular/cli@16 engines 为 `^16.14.0 \|\| >=18.10.0`，Node 24 通过 |

版本阶梯各主版本的可安装最新版本（`npm view` 核实，2026-12-29，第二段逐级升级用，不编造补丁号）：

| 主版本 | @angular/core 最新 | @angular/cli 最新 |
| --- | --- | --- |
| 17 | 17.3.12 | 17.3.17 |
| 18 | 18.2.14 | 18.2.21 |
| 19 | 19.2.25 | 19.2.27 |
| 20 | 20.3.36 | 20.3.43 |
| 21 | 21.2.28 | 21.2.34 |
| 22 | 22.3.4 | 22.3.2 |

## 建仓命令与依赖装配

建仓（v16 NgModule 形态：`--standalone=false` 保住 NgModule，`--routing=false` 与正文清单 28-1 的 imports 无 Router 一致）：

```bash
npx -y @angular/cli@16 new ngmodule-migration-demo --standalone=false --routing=false --style=css --skip-git --defaults
```

依赖安装（建仓命令内已含 npm install；如需重装）：

```bash
npm install
```

正文围栏 import 依赖集核对（清单 28-1）：`@angular/core`、`@angular/platform-browser`、`@angular/forms` 三包均在 package.json 依赖里，零外溢依赖；组件模板的 `*ngIf`/`*ngFor` 与 date 管道由 BrowserModule 随 CommonModule 导出承接，无新增依赖。

工程文件（迁移前分支）：`package.json`、`angular.json`（builder=@angular-devkit/build-angular:browser，polyfills 含 zone.js）、`src/main.ts`（platformBrowserDynamic 引导）、`src/app/app.module.ts`（正文清单 28-1 逐字）、`src/app/app.component.*`、`src/app/task-list/task-list.component.*`（*ngIf/*ngFor 模板）、`src/app/task-form/task-form.component.*`（[(ngModel)] + required/minlength 模板属性校验）、`src/app/task.service.ts`（构造注入目标 + setInterval 普通字段更新，为 28.7 zoneless 试点失败用例预备旧态）。

## 基线实测输出原文

### ng build（production，退出码 0）

```text
- Generating browser application bundles (phase: setup)...
✔ Browser application bundle generation complete.
✔ Browser application bundle generation complete.
- Copying assets...
✔ Copying assets complete.
- Generating index html...
✔ Index html generation complete.

Initial Chunk Files           | Names         |  Raw Size | Estimated Transfer Size
main.385a4e83c3402124.js      | main          | 166.95 kB |                46.52 kB
polyfills.1d3949f4003c64e8.js | polyfills     |  33.05 kB |                10.68 kB
runtime.fb7504bea4655ec8.js   | runtime       | 924 bytes |               514 bytes
styles.ef46db3751d8e999.css   | styles        |   0 bytes |                       -

| Initial Total | 200.91 kB |                57.71 kB

Build at: 2026-12-29T00:22:43.355Z - Hash: 3efd52cd7243b6f5 - Time: 10837ms
```

### ng test（karma，退出码 0，7 用例全过）

实测命令：`npx ng test --watch=false --browsers=ChromeHeadless`（watch=false 与 v16 karma builder 默认一致，为显式声明；ChromeHeadless 为无头运行口径，`npm test` 即 `ng test` 默认开有头 Chrome 窗口）。

```text
29 12 2026 08:27:27.477:INFO [karma-server]: Karma v6.4.4 server started at http://localhost:9876/
29 12 2026 08:27:27.479:INFO [launcher]: Launching browsers ChromeHeadless with concurrency unlimited
29 12 2026 08:27:27.483:INFO [launcher]: Starting browser ChromeHeadless
29 12 2026 08:27:28.010:INFO [Chrome Headless 159.0.0.0 (Windows 10)]: Connected on socket DmiR0AnGzF-59NkAAAAA with id 1605034
Chrome Headless 159.0.0.0 (Windows 10): Executed 0 of 7 SUCCESS (0 secs / 0 secs)
Chrome Headless 159.0.0.0 (Windows 10): Executed 7 of 7 SUCCESS (0.083 secs / 0.072 secs)
TOTAL: 7 SUCCESS
```

7 个用例的构成：AppComponent 3 个（创建、title、挂载 task-form/task-list），TaskListComponent 2 个（创建、*ngFor 渲染初始 3 条），TaskFormComponent 2 个（创建、模板属性校验驱动提交按钮禁用）。

测试修正记录（如实）：首轮 ng test 1 个用例失败（TaskFormComponent 提交按钮状态断言）。原因：NgForm.addControl 的控件注册在一个 promise 里完成（v16 @angular/forms 源码行为），同步断言跑在注册完成之前；且 TaskService 的 setInterval 让测试 zone 永不空闲，`whenStable()` 会超时。修法：先 `await Promise.resolve()` 冲刷注册微任务再 `detectChanges()`，改用输入事件驱动断言（required/minlength 逐档校验按钮禁用态）。修复后 7 用例全过。

## 表 28-1 迁移前盘点对账（逐项核对工程实态）

| 旧特征（正文表 28-1） | 工程实态 | 核对结果 |
| --- | --- | --- |
| app.module.ts 集中声明 | src/app/app.module.ts：@NgModule 声明 3 组件 + imports [BrowserModule, FormsModule] + bootstrap [AppComponent]，与正文清单 28-1 逐字一致 | 一致 |
| *ngIf、*ngFor 结构型指令 | task-list.component.html：`*ngFor="let task of tasks"` 与 `*ngIf="tasks.length === 0"`；task-form.component.html：错误提示用 `*ngIf` | 一致 |
| [(ngModel)] 模板驱动表单 | task-form.component.html：title/estimate 两字段 `[(ngModel)]`，required、minlength 写在 input 标签属性上 | 一致 |
| zone.js 变更检测 | angular.json build 目标 `"polyfills": ["zone.js"]`，test 目标含 `zone.js/testing`；package.json 依赖 zone.js ~0.13.0 | 一致 |
| @angular-devkit/build-angular 构建配置 | angular.json build 目标 `"builder": "@angular-devkit/build-angular:browser"`（webpack 链） | 一致 |

对账结论：5 项全部在工程实态找到对应实物，与正文表 28-1 无偏差。

## 迁移五步实测记录（第二段续写）

- 基线 tag：`pre-migration`（迁移前态，本 README 所记状态）。
- 回滚点纪律：每级升级与每步迁移各自提交，失败先修本级再走下一级。
- app.config.ts 两阶段形态（正文清单 28-4 zone 装配 / 28-9 zoneless 终态）：实物按 28-9 终态，28-4 阶段一形态在此补记（沿 ch025 时钟组件判例）。
- vitest 口径：本章迁移工程由旧 karma 链逐级升上来，最终测试运行器版本按第二段实测记录为准（正文 28.10 双口径并述，禁单值混写）。

### 段 2a 机械版本阶梯（2026-12-29，v16 → v22，tag `post-ladder-v22`）

本段只做机械版本阶梯（正文 28.3 / 清单 28-2），五步迁移（standalone/inject、控制流、Signal Forms、zoneless、构建链切换）全部未做，留给段 2b。实测命令口径：`npx ng update @angular/core@<台账补丁版> @angular/cli@<台账补丁版> --allow-dirty`，版本钉死到上文版本台账核实值（与清单 28-2 的 `@17` 主版本写法收敛到同一 npm 最新可安装补丁，`npm ls` 逐级复核实装）。每级两门（`ng build` production + `ng test --watch=false --browsers=ChromeHeadless`）全绿才进下一级并落 git commit 锚点；ng update/build/test 输出原文全程留档 `_work/ladder-vNN-*.log`（临时区，不入库）。

#### 阶梯总表

| 级 | core / cli 实装（npm ls 复核） | typescript | zone.js | build | test | git 锚点 |
| --- | --- | --- | --- | --- | --- | --- |
| v17 | 17.3.12 / 17.3.17 | 5.1.6→5.4.5 | 0.13.3→0.14.10 | exit 0（201.18 kB） | karma 7/7 | 201df77 |
| v18 | 18.2.14 / 18.2.21 | 5.4.5（未动） | 0.14.10（未动） | exit 0（216.69 kB） | karma 7/7 | c70e1c8 |
| v19 | 19.2.25 / 19.2.27 | 5.8.3 | 0.15.1 | exit 0（216.76 kB） | karma 7/7 | 312f373 |
| v20 | 20.3.36 / 20.3.43 | 5.8.3（未动） | 0.15.1（未动） | exit 0（217.69 kB） | karma 7/7 | 2d7760d |
| v21 | 21.2.28 / 21.2.34 | 5.9.3 | 0.15.1（未动） | exit 0（212.92 kB） | karma 7/7 | d2ff08c |
| v22 | 22.3.4 / 22.3.2 | **6.0.3** | 0.15.1（未动） | exit 0（230.13 kB，修复后） | karma 7/7 | 56b6f7c |

#### v16 → v17（201df77）

ng update 迁移器清单：@angular/cli 4 条（nguniversal 包名替换、angular.json 弃用选项、browser-sync devDep 条件登记等，其中 angular.json 弃用选项迁移实际改了 1 文件）；@angular/core 4 条（@ 字符转 HTML 实体、TransferState 导入搬家、useJit/missingTranslation 清理、无效双绑长形改写），本工程命中 1 条（angular.json）。依赖变化：typescript 5.1.6→5.4.5、zone.js 0.13.3→0.14.10，builder 仍 `@angular-devkit/build-angular:browser`。

```text
Updating package.json with dependency zone.js @ "0.14.10" (was "0.13.3")...
** Executing migrations of package '@angular/cli' **
> Replace deprecated options in 'angular.json'.
UPDATE angular.json (2779 bytes)
  Migration completed (1 file modified).
```

#### v17 → v18（c70e1c8）

依赖零版本变化（core/cli 之外 typescript、zone.js 均未动）。@angular/cli 提供 **1 条可选迁移**：

```text
** Optional migrations of package '@angular/cli' **
This package has 1 optional migration that can be executed.
❯ Migrate application projects to the new build system.
  ng update @angular/cli --name use-application-builder
```

`use-application-builder` 未执行（application builder 切换属正文第五步构建链切换范围，段位边界）。builder 实态仍 `@angular-devkit/build-angular:browser`。

#### v18 → v19（312f373）

依赖变化：typescript 5.8.3、zone.js 0.15.1。@angular/core 的 **non-standalone 标注迁移器自动执行**，给 3 个组件显式补 `standalone: false`（v19 起 standalone 默认 true，迁移器为保 NgModule 形态补显式标注）：

```text
> Updates non-standalone Directives, Component and Pipes to 'standalone:false' and removes 'standalone:true' from those who are standalone.
UPDATE src/app/app.component.ts (256 bytes)
UPDATE src/app/task-list/task-list.component.ts (601 bytes)
UPDATE src/app/task-form/task-form.component.ts (632 bytes)
  Migration completed (3 files modified).
```

可选迁移 2 条（`provide-initializer`、`use-application-builder`）均未执行。zone.js 0.14.x→0.15.x 跨小版本未破坏 karma 链与 build。

#### v19 → v20（2d7760d）

@angular/cli 命中 3 条：生成默认值迁移（angular.json，style guide 行为保持）、provideServerRendering 搬家（未命中）、**tsconfig `moduleResolution`→`bundler`**；karma 默认配置文件清理检查（本工程无独立 karma.conf，未命中）。@angular/core 命中 DOCUMENT 搬家、InjectFlags、TestBed.get→inject（均未命中）。可选迁移：`control-flow-migration`（v20 阶梯**未执行**，正文第二步对应物）、`router-current-navigation`，均未跑。builder 仍 `@angular-devkit/build-angular:karma`，测试链未切换。

#### v20 → v21（d2ff08c）—— 控制流迁移在阶梯内自动执行

依赖变化：typescript 5.9.3；tsconfig `lib` 升 es2022+。两条**实质改写**：

```text
> Migrates deprecated bootstrap options to providers.
UPDATE src/main.ts (333 bytes)

> Converts the entire application to block control flow syntax.
UPDATE src/app/task-form/task-form.component.html (690 bytes)
UPDATE src/app/task-list/task-list.component.html (497 bytes)
  Migration completed (2 files modified).
```

- main.ts：`bootstrapModule(AppModule, { applicationProviders: [provideZoneChangeDetection()] })`（ NgModule 引导形态下的 zone provider 迁移，platformBrowserDynamic 引导未变）。
- 模板：`*ngIf`→`@if`、`*ngFor`→`@for (task of tasks; track task)`——v21 起 `ng update` 把控制流转换作为**必跑迁移**执行，不再像 v20 那样列为可选。`track task` 为迁移器默认形态（按条目引用 track），与正文 28.5「track 审查」的复核对象在阶梯后已部分前置。
- 测试链：karma 6.4.4 + jasmine-core 4.6.1 原样保留（v21 未自动切 vitest）。

#### v21 → v22（56b6f7c）—— TS 6.0.3 与 TS5101 本级修复

依赖变化：**typescript 6.0.3**（v22 支持 TS 6）；`istanbul-lib-instrument` 进入 devDependencies（karma coverage 依赖搬家）。@angular/core 迁移器给 3 个组件补 **`ChangeDetectionStrategy.Eager`**（v22 行为变化配套，zone.js 下保持 eager 语义）；tsconfig.app.json / tsconfig.spec.json 关闭两条 v22 新增扩展诊断。

```text
> Adds `ChangeDetectionStrategy.Eager` to all components.
UPDATE src/app/app.component.ts (333 bytes)
UPDATE src/app/task-list/task-list.component.ts (678 bytes)
UPDATE src/app/task-form/task-form.component.ts (709 bytes)
```

**本级失败与修复（如实）**：v22 升级后首轮 `ng build` 失败——TS 6.0.3 报 TS5101 两处：`baseUrl`（脚手架遗留，无 paths 映射）与 `downlevelIteration`（target ES2022 下无意义）在 TS 6 已弃用且默认报错。v22 迁移器未自动清理这两项。修复：从 tsconfig.json 删除这两项（选删除而非压 `ignoreDeprecations: "6.0"`），复跑 build exit 0。修复属本级机械修复，不动工程结构，不属五步迁移。

**karma→vitest 实态**：卡面预计 v20/21 切换级——实态是 v20/v21/v22 三级 `ng update` 均**未自动切换**，v22 提供**可选迁移**：

```text
** Optional migrations of package '@angular/cli' **
❯ Migrate projects using legacy Karma unit-test builder to the new unit-test builder with Vitest.
  ng update @angular/cli --name migrate-karma-to-vitest
```

按卡面「按 CLI 迁移器实态走」，本段不执行可选切换；测试链全阶梯保持 karma 6.4.4，7 用例全绿。vitest 切换与 28.10 收尾口径留给段 2b 裁决。

#### 段位边界记录（可选迁移全部未执行）

阶梯中被 ng update 列为可选、本段一律未跑的迁移器：`use-application-builder`（v18/19/20/21 反复提供）、`provide-initializer`（v19）、`control-flow-migration`（v20；v21 起同类迁移转为必跑并已自动执行）、`router-current-navigation`（v20/21）、`migrate-karma-to-vitest`（v22）、`use-library-builder`（v22，无库不适用）。五步迁移（standalone/inject、控制流复核、Signal Forms、zoneless、构建链切换 application builder）全部留给段 2b。

#### 测试瞬态记录

F113 类瞬态（forks worker 超时）全阶梯未复现；6 级 12 门（6 build + 6 test）一次通过 5 级，唯 v22 build 首轮因 TS5101 失败（见上），修复后全绿。无重跑记录。

### 段 2b 五步迁移实测（2026-12-29，起点 tag `post-ladder-v22`，收尾 commit `7fadee0`）

本段执行正文五步迁移（standalone/inject → 控制流 → Signal Forms → zoneless → 构建链）+ httpResource 可选迁移项核实 + 收尾三条命令。实测命令口径：迁移器一律 `ng generate @angular/core:<name> --interactive=false --path=src`（交互提示旗标自动应答）；`ng update @angular/cli --name use-application-builder`。每步 build/test 双门全绿才落 commit 锚点，输出原文全程留档 `_work/step*.log`（临时区，不入库）。

#### 段 2b 总表

| 步 | 动作 | 两门结果 | git 锚点 |
| --- | --- | --- | --- |
| 第一步 standalone+注入 | standalone 迁移器 3 pass + inject 迁移器 | build exit 0（224.40 kB）+ 7/7 | 2f0ecdd |
| 第二步 控制流 | W12 张力裁决实验 | 无文件变更（见下） | —（记录在案） |
| 第三步 Signal Forms | 手工改写 form()/[formField]/schema | build exit 0（238.67 kB）+ 7/7 | 060b0a3 |
| 第四步 zoneless | 4a 试点 + 失败用例 + 信号化修复；4b 摘 zone.js | 试点 build exit 0（236.48 kB）+ 8/8；摘除 build exit 0（201.62 kB）+ 8/8 | a943463 / 160eb39 |
| 第五步 构建链 | use-application-builder + 清单 28-10 对齐 | build exit 0（202.75 kB/2.9s）+ 8/8 | 7fadee0 |
| 收尾 | ng update / ng build / ng test | 三条 exit 0 | — |

#### 第一步：standalone 与注入迁移器（2f0ecdd）

standalone 迁移器实跑三 pass（v22 实态拆为三个 `--mode`，与正文 28.4 叙述的三件事一一对应）：`convert-to-standalone` → `standalone-bootstrap` → `prune-ng-modules`。

```text
> convert-to-standalone:
UPDATE src/app/task-list/task-list.component.ts (724 bytes)
UPDATE src/app/task-form/task-form.component.ts (760 bytes)
UPDATE src/app/app.module.ts (521 bytes)
UPDATE src/app/app.component.spec.ts (1376 bytes)
UPDATE src/app/task-form/task-form.component.spec.ts (1798 bytes)
UPDATE src/app/task-list/task-list.component.spec.ts (864 bytes)

> standalone-bootstrap（--path=src）:
DELETE src/app/app.module.ts
UPDATE src/main.ts (482 bytes)
UPDATE src/app/app.component.ts (501 bytes)
UPDATE src/app/app.component.spec.ts (1356 bytes)

> prune-ng-modules: Nothing to be done.（app.module.ts 已被 bootstrap pass 删除）
```

- 实测坑（W15）：首次跑 `standalone-bootstrap` 用 `--path=src/app` 输出 `Nothing to be done.`——迁移范围把 `src/main.ts` 排除在外；改 `--path=src` 后命中。convert pass 对 `--path=src/app` 正常（组件全在 src/app 下）。
- 组件级对照：TaskFormComponent → standalone + `imports: [FormsModule]`；TaskListComponent → standalone + `imports: [DatePipe]`；AppComponent → standalone + `imports: [TaskForm, TaskList]`。declarations 与 imports 两张名单清空后依赖落到组件级 imports 数组，与正文 28.4 叙述一致。
- 引导对照：`platformBrowserDynamic().bootstrapModule(...)` → `bootstrapApplication(AppComponent, appConfig)`。迁移器原始产物是 inline `providers: [importProvidersFrom(BrowserModule, FormsModule)]` 且残留 platformBrowserDynamic 无用 import，按清单 28-4 口径手工收口（W23）：providers 归属重新登记进 app.config.ts，main.ts 只留 bootstrapApplication + appConfig 两行职责。
- app.config.ts 阶段一形态 = 清单 28-4 逐字（`provideZoneChangeDetection({ eventCoalescing: true })`），本段核验连续逐字块 PASS；现工作区已按第四步换 zoneless 终态，阶段一形态在 commit 2f0ecdd 可核。
- inject 迁移器（`ng generate @angular/core:inject --interactive=false --path=src`）：

```text
UPDATE src/app/task-form/task-form.component.ts (669 bytes)
UPDATE src/app/task-list/task-list.component.ts (634 bytes)
```

  两处 `constructor(private taskService: TaskService) {}` → `private taskService = inject(TaskService);`，与正文清单 28-5 迁移后形态一致；TaskService 类上 `@Injectable({ providedIn: 'root' })` 保留，注入行为不变。
- 两门：`ng build` exit 0（Initial total 224.40 kB，日志带 builder deprecation 警告，指向第五步）+ `ng test` 7/7。

#### 第二步：控制流迁移器——W12 张力裁决实验（无代码变更）

`ng generate @angular/core:control-flow --interactive=false --path=src` 输出原文：

```text
Nothing to be done.
```

- 张力确认（W12 接续）：正文清单 28-6 的执行时点前提（第二步才迁控制流）与 CLI 实态有出入——v21 起 `ng update` 已把控制流转换列为必跑迁移在阶梯内自动执行（段 2a 记录），模板在进入本段前已是 `@if`/`@for`，本步实跑 no changes。供 fact-checker/正文臂裁决正文 28.5 执行时点口径。
- track 审查两问（正文 28.5）实测作答：
  1. 这份数据有没有稳定的业务键——**有**：`Task.id`（TaskService 自增主键）。
  2. 列表会不会在中途插入或重排——**不会**：`add()` 尾部追加、`toggle()` map 重建保序，无中途插入/重排。
- 审查结论：两问都指向主键 → track 宜写业务键 `task.id`（正文清单 28-7 迁移后形态示例的写法）。
- track 现状（如实记录，供裁决）：工程模板为 `@for (task of tasks; track task)`——v21 迁移器默认形态（按条目引用），既非 `$index` 也非 `task.id`；`$index` 未出现在工程任何模板。本段保持迁移器输出原态未手工改写：改写属正文审查结论的应用动作，是否回灌由正文臂定。

#### 第三步：Signal Forms 手工改写（060b0a3）

- 回滚点：原表单组件目录备份 `_work/backup-task-form-pre-signal/`（表 28-2 第三步「原表单组件目录备份」）+ git 锚点 2f0ecdd。
- 文件改版：`task-form.component.{ts,html,spec.ts}` → `task-form.{ts,html,spec.ts}`（新命名，与清单 28-8 source 路径一致）。清单 28-8 为节选：围栏块逐字落入 task-form.ts（连续性见文末契约核验表），节选外补 `inject(TaskService)` 与 `submit()`（读 `model()` 取值、`taskForm().valid()` 门卫、`taskForm().reset()` 复位）；围栏 import 行逐字保留，`inject` 用同包第二条 import 语句承接（W19）。
- 模板（task-form.html）：校验规则从 input 标签属性集中进 `form()` 第二参 schema（required/minLength + 中文 message），模板只留 `[formField]` 绑定；错误回显 `touched() && invalid()` + `errors()`（ch016 signal-forms-demo 判例口径，第 16 章规范沿用）；提交按钮 `[disabled]="!taskForm().valid()"`。
- 实测差异（W18）：`NG8022: Setting the 'name' attribute is not allowed on nodes using the '[formField]' directive`（正文未提该诊断）——模板去掉 name 属性后 build 过；spec 选择器随之 `input[name="title"]` → `input[type="text"]`。
- 校验行为对照两点（正文 28.6）实测成立：其一，规则位置模板属性 → schema；其二，回显读法 ngForm 模板引用变量 → 字段状态（errors()/touched()/invalid()）。既有表单用例同流程跑通（required/minlength 逐档按钮禁用态断言，7/7）。
- 两门：build exit 0（238.67 kB）+ test 7/7。

#### 第四步：zoneless 试点与 zone.js 摘除（a943463 / 160eb39）

- 试点（4a）：app.config.ts 换 `provideZonelessChangeDetection()`（清单 28-9 终态，连续逐字块 PASS），zone.js 先不摘。试点期全量测试与失败用例运行。
- **失败用例真实复现**（`_work/step4-failcase-pilot3.log`，退出码 1）：

```text
WARN: 'NG0914: The application is using zoneless change detection, but is still loading Zone.js. Consider removing Zone.js to get the full benefits of zoneless. In applications using the Angular CLI, Zone.js is typically included in the "polyfills" section of the angular.json file.'

Expected '上次刷新：08:00:00' not to be '上次刷新：08:00:00'.
    at <Jasmine>
    at UserContext.<anonymous> (src/app/task-list/task-list.zoneless.spec.ts:34:23)
```

  机制：setInterval 直接改普通字段 `lastRefreshed`，zoneless 下无显式触发源，变更检测不被调度，DOM 停在 `new Date(0)` 的渲染值（08:00:00）。
- 修复（第 12 章条件清单：状态改信号）：`TaskService.lastRefreshed` 改 `signal<Date>`，interval 内 `.set(new Date())`；task-list 读法改 `lastRefreshed()`。修复后回归用例全绿，全量 **8/8**（7 原有用例 + 1 zoneless 回归用例，回归用例等待 interval 真实触发后断言 DOM 刷新）。
- 路线 A（采纳，160eb39）：从 polyfills 摘掉 zone.js——build 目标 `polyfills: ["zone.js"]` → `[]`、test 目标 `["zone.js","zone.js/testing"]` → `[]`（对应清单 28-10 polyfills 空数组终态），摘完复跑 build exit 0（201.62 kB，polyfill 包体消失）+ 8/8 全绿 + NG0914 警告消失（log 0 处）。zone.js 依赖保留在 package.json 未卸载（正文只要求摘 polyfills，卸载非本段范围）。
- 路线 B（对照记录，未采纳）：保留 zone.js 维持原变更检测装配、zoneless 迁移整体延后——试点期（4a，commit a943463）即该形态，随时可退。
- 实测坑（W16/W17）：TestBed 不读 app.config.ts——失败用例须在 TestBed 里显式 `providers: [provideZonelessChangeDetection()]`，否则测的仍是 zone 路线（首轮假阴性通过）；interval 每 5s 触发，等待需跨 5s，jasmine 默认异步超时 5000ms 不够用，该用例 `DEFAULT_TIMEOUT_INTERVAL` 抬至 12000。

#### 第五步：构建链切换（7fadee0）

- 回滚点：angular.json 旧配置另存 `_work/backup-angular-json/angular.json.pre-application-builder`（表 28-2 第五步口径）+ git 锚点 160eb39。
- 迁移器实跑：`ng update @angular/cli --name use-application-builder`（v18 起反复提供的可选迁移，段 2a 未执行、本段执行）：

```text
❯ Migrate application projects to the new build system.
    The output location of the browser build has been updated from "dist/ngmodule-migration-demo" to "dist/ngmodule-migration-demo/browser". You might need to adjust your deployment pipeline or, as an alternative, set outputPath.browser to "" in order to maintain the previous functionality.
UPDATE angular.json (3171 bytes)
UPDATE package.json (1079 bytes)
UPDATE tsconfig.json (832 bytes)
- Installing packages (npm)...
✔ Packages installed successfully.
  Migration completed (3 files modified).
```

- 5 处差异逐项核对（正文 28.8）：

| 差异项 | 迁移前（webpack 链） | 迁移后（application builder） |
| --- | --- | --- |
| builder | @angular-devkit/build-angular:browser | @angular/build:application |
| outputPath | 字符串 dist/ngmodule-migration-demo | 迁移器写 `{base: ...}` 对象并提示产物挪 browser 子目录；按 ch24 判例（字符串 outputPath 产物仍落 `<outputPath>/browser/`）手工改回字符串同值——与清单 28-10 及正文「产物沿用 browser 目录布局」双兼容 |
| 入口键 | `main: src/main.ts` | `browser: src/main.ts` |
| assets | ["src/favicon.ico", "src/assets"] | `[{glob: "**/*", input: "public"}]`——迁移器未自动挪源目录，手工迁 favicon 至 public/ 并对齐（ch24 同构）；src/assets 移除 |
| styles | src/styles.css | src/styles.css（不变） |

- polyfills：`[]`（第四步路线 A 终态，与清单 28-10 一致）。
- 配套变化（迁移器自动）：package.json devDep `@angular-devkit/build-angular` → `@angular/build`（webpack 链退场）；serve/extract-i18n/test 目标 builder 同步换 `@angular/build:dev-server/extract-i18n/karma`；development 配置里 buildOptimizer/vendorChunk 等 webpack 专属项清除；tsconfig.json 补 `esModuleInterop: true`。
- build 目标已对齐清单 28-10（节选超集：configurations 块为节选外内容）；build exit 0（202.75 kB，**2.946s**，对照 webpack 链末轮 6.2s）+ test 8/8；产物布局 `dist/ngmodule-migration-demo/browser/`（browser 目录 + favicon.ico/index.html/3rdpartylicenses.txt 同级于 browser/ 上层）。
- **karma→vitest 实态**：use-application-builder 只把 test builder 换为 `@angular/build:karma`，**未切 vitest**；`migrate-karma-to-vitest` 可选迁移本段仍不执行（段 2a W11 口径接续）。

#### httpResource 可选迁移项核实（正文 28.9）

工程无请求层实物：TaskService 为内存态（tasks 数组），无 HttpClient、无 GET 查询；清单 28-1 的 imports 也无 HttpClientModule。表 28-3 口径对照记录：GET 列表/GET 详情=可迁移，POST/PUT 写操作=保留 HttpClient，按动作取数=保留 HttpClient——本工程零请求层改动，可选迁移项**不适用**（据实记录，非豁免）；「写操作保留 HttpClient」口径与表 28-3 逐行核对一致，无违例。

#### 收尾三条命令（正文 28.12；`_work/final-ngupdate.log` / `step5-build.log` / `step5-test.log`）

```text
> ng update
We analyzed your package.json and everything seems to be in order. Good work!

> ng build
Initial total | 202.75 kB | 57.25 kB transfer
Application bundle generation complete. [2.946 seconds]
（exit 0）

> ng test --watch=false --browsers=ChromeHeadless
Chrome Headless 159.0.0.0 (Windows 10): Executed 8 of 8 SUCCESS (5.405 secs / 5.396 secs)
TOTAL: 8 SUCCESS
（exit 0）
```

#### 测试运行器口径（正文 28.10 双口径并表核对）

| 口径 | 正文表述 | 本工程实态 |
| --- | --- | --- |
| CLI 生成工程随 ^22.3 线 | vitest ^5.0.0 | —（非本工程形态） |
| 手装工程 | ^4.0.8（实跑 4.1.12） | —（非本工程形态） |
| 本章迁移工程（旧项目逐级升上来） | 实际版本以 lab/ch28 实测记录为准 | **karma 6.4.4 + jasmine-core 4.6.1，8/8 全绿**；migrate-karma-to-vitest 可选迁移全段未执行（段 2a W11 接续）；use-application-builder 仅把 test builder 换为 @angular/build:karma，未切 vitest |

#### 表 28-2 五步迁移清单与回滚点对账

| 步 | 正文回滚点主张 | 工程实物 |
| --- | --- | --- |
| 第一步 standalone 与注入 | 迁移前分支保留，逐级升级各自提交 | tag `pre-migration` + tag `post-ladder-v22` + 6 级 ladder commit（201df77…56b6f7c） |
| 第二步 控制流 | 模板改写前备份 | ladder commit 2d7760d（v20 态，模板仍星号前缀） |
| 第三步 Signal Forms | 原表单组件目录备份 | `_work/backup-task-form-pre-signal/` + commit 2f0ecdd |
| 第四步 zoneless 可选化 | zone.js 摘除前配置可还原 | commit a943463（试点态：zoneless provider + zone.js 在 polyfills，即路线 B 全形） |
| 第五步 构建链 | angular.json 旧配置另存一份 | `_work/backup-angular-json/angular.json.pre-application-builder` + commit 160eb39 |

#### 迁移前后对照表（表 28-1 五项终态）

| 旧特征（表 28-1） | 迁移前实物 | 迁移后实物 |
| --- | --- | --- |
| app.module.ts 集中声明 | app.module.ts（清单 28-1 逐字） | 文件已删除；`bootstrapApplication(AppComponent, appConfig)` + app.config.ts（清单 28-9 终态） |
| *ngIf、*ngFor 结构型指令 | 星号前缀模板 | `@if`/`@for (…; track task)`（v21 迁移器阶梯内自动执行，本步 no changes） |
| [(ngModel)] 模板驱动表单 | task-form.component.*（ngForm 引用读错误态） | task-form.ts/html（`form()` + `[formField]` + schema 校验） |
| zone.js 变更检测 | polyfills: ["zone.js"] | `provideZonelessChangeDetection()` + lastRefreshed 信号化；polyfills: [] |
| @angular-devkit/build-angular 构建配置 | browser/karma/dev-server（webpack 链） | @angular/build: application/karma/dev-server（Vite+esbuild 链） |

#### 围栏逐字契约核验（P220，source 绑定围栏 5 处全核）

| 清单 | 对照实物 | 结果 |
| --- | --- | --- |
| 28-1 app.module.ts | tag pre-migration | 逐行包含 PASS + 连续逐字块 PASS（迁移后按正文叙事删除，git 历史可核） |
| 28-4 app.config.ts 阶段一 | commit 2f0ecdd | PASS + PASS |
| 28-8 task-form.ts | 工作区 | 逐行包含 PASS；节选超集（节选外成员：inject/submit、同包双 import 承接 inject） |
| 28-9 app.config.ts 终态 | 工作区 | PASS + PASS（连续逐字） |
| 28-10 angular.json build 目标 | 工作区 | 逐行包含 PASS；节选超集（节选外：configurations 块，styles 收口逗号差异） |

核验口径：`_work/fence-contract-check.py`（临时区）——source 绑定围栏逐行（strip 后）须全部命中实物；「连续逐字块」为围栏行序在实物中的连续出现，28-8/28-10 为正文标明的节选，超集属节选语义。

