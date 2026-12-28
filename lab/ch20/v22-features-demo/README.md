# v22-features-demo（lab/ch20 实测工程）

第 20 章「Angular 22 新特性与 AI-ready 表面」六特性对照表的验证工程。回执：`chapters/_work/receipts-ch020/receipt-01.md`。

## 运行命令

```bash
npm install
npm run build        # ng build，EXIT 0
npm test             # ng test --no-watch --browsers=ChromiumHeadless，6 文件 16 用例全过
```

实测环境：Node v24.15.0 / npm 11.12.1 / @angular/* 22.3.4（^22.2.0 范围内）/ vitest 4.1.12 + @vitest/browser-playwright 4.1.12 + playwright 1.66.1 / TS 6.0.3 / @angular/cli 22.3.2。

## 依赖核验（对照表原始数据之一）

- `package.json` 依赖全部在 version-lock 双口径内：@angular/* ^22.2.0（实装 22.3.4）、rxjs ^7.8.0、tslib ^2.3.0、vitest ^4.0.8（手装工程口径，实装 4.1.12）。
- **Angular Aria 未预装**（正文口径：实测回执回填后才进 package.json）。npm 实核：包名 `@angular/aria` 存在，latest 22.3.5（dist-tags：latest 22.3.5 / next 22.4.0-next.4 / v21-lts 21.2.14）；subpath 导出 accordion/combobox/grid/listbox/menu/tabs/toolbar/tree（各含 /testing）；**无 dialog 原语**；peerDependencies 要求 `@angular/cdk` 22.3.5 + `@angular/core` ^22——回填 package.json 时须与 @angular/cdk 一并考虑（两包皆 lock 外新增）。
- WebMCP：`@angular/core` 22.3.4 实装导出 `provideExperimentalWebMcpTools(tools: ToolDescriptor[]): EnvironmentProviders` 与 `declareExperimentalWebMcpTool(tool, injector?): Promise<void>`（@experimental 22.0 标注在案，d.ts 原文）。angular.dev/ai/webmcp 另述的 Signal Forms 集成（`provideExperimentalWebMcpForms` / `experimentalWebMcpTool` 选项）在 22.3.4 core **未导出**。
- 装配补记：初装遗漏 `@angular/forms`（清单 20-8 从 `@angular/forms/signals` 导入），补 `"@angular/forms": "^22.2.0"`（实装 22.3.4）后 build 过。属工程装配遗漏，非章内口径错误。

## 表 20-1 原始数据（逐项证据）

| 特性 | 表内档 | ch20 实测结果 | 证据 |
| --- | --- | --- | --- |
| Signal Forms | 前章回指（第 16 章，lab/ch16 实测） | 三步闭环复测通过，前章回指档维持 | `signal-forms-page.spec.ts` 3 用例 |
| @Service() | 前章回指（第 11 章，lab/ch11 实测） | 无参声明自动根级 provided 复测通过（两次注入同例），维持 | `service-decorator-page.spec.ts` 2 用例 |
| injectAsync() | 前章回指（第 11 章，lab/ch11 实测） | 取件函数形态复测通过（字段为函数、调用后取得实例且与 DI 同例），维持 | `inject-async.spec.ts` 2 用例 |
| Angular Aria | 官方文档（未实测） | **升档材料已备**：包名/API 形态实核（npm + tarball d.ts）；壳行为实测通过。原语接入未实测（包未预装），是否升「lab 实测」由 writer 裁 | 本表 Aria 行 + 回执第 4 节 |
| Agent Skills | 官方文档（未实测） | 清单文件可解析+页面加载实测通过；官方口径核出字段级差异（见下） | `manifests.spec.ts` + agent-skills 页 |
| WebMCP | 官方文档（未实测） | 集成入口实测通过（注册 provider 引导不炸 + execute 注入上下文取服务）；端到端助手调用无浏览器原生面，未测 | `webmcp-page.spec.ts` 3 用例 + 回执第 4 节 |

### 复测输出记录

- Signal Forms 三步闭环（清单 20-1）：初始空值 `f.name().invalid() === true` 且提示「名称不能为空」可见 → 输入「合同A」后 `f.name().value() === '合同A'`、`invalid() === false`、提示消失。三步各占一条用例。
- @Service()（清单 20-2/20-9）：`TestBed.inject(CounterStore)` 两次取件同一实例（根级单例）；组件 `inject(CounterStore)` 同例，按钮 increment 后 `count() === 1`。
- injectAsync()（清单 20-3）：`report.exporter` 字段 `typeof === 'function'`（调用前不是实例）；`await exporter()` 返回 `ExporterService` 实例且 `toBe(TestBed.inject(ExporterService))`；`report.generate()` 返回 `'exported-report'`。
- dialog 模态语义（第 15 章口径，清单 20-4）：showModal 后 `open === true`；**真实键盘 Escape（userEvent → CDP 真实输入）关闭对话框**（UA 触发 cancel → 默认动作关闭）；对未打开 dialog 调 close() 不抛错保持关闭。注：合成 `dispatchEvent(new Event('cancel'))` 不触发默认动作（首轮用例失败原因），「Esc 自带关闭」须真实键盘事件实测。
- 清单 20-5/20-6 JSON：import 加载 + 字段断言通过（`contract-summary` / `get_contract`）。
- WebMCP 注册：`provideExperimentalWebMcpTools([tool])` 与组件引导并存不炸；execute 在注入上下文（TestBed.runInInjectionContext）内 `inject(ContractStore)` 取件成功并返回 `{content:[{type:'text',text:'contract-detail'}]}`。端到端调用（AI 助手经浏览器 WebMCP 客户端调工具）未测：Chromium 无原生 WebMCP 客户端，官方建议的 `@mcp-b/webmcp-polyfill` 属 lock 外依赖（MANIFEST 第 8 条禁引入）。

## 六目录页面职责（每页一条运行入口）

| 目录 | 页面 | 职责 | 访问地址 |
| --- | --- | --- | --- |
| features/signal-forms | SignalFormsPage | 跑清单 20-1 三步闭环（form(signal(...))+[formField]+required） | /signal-forms |
| features/service-decorator | ServiceDecoratorPage | 跑 @Service() 声明与 inject() 消费（CounterStore 计数） | /service-decorator |
| features/inject-async | InjectAsyncPage | 跑异步注入取件（ReportService.generate()） | /inject-async |
| features/angular-aria | AngularAriaPage | 开对话框验第 15 章模态语义 | /angular-aria |
| features/agent-skills | AgentSkillsPage | 展示清单 20-5 清单文件内容（import 加载） | /agent-skills |
| features/webmcp | WebMcpPage | 展示清单 20-6 注册形态 + 集成入口 spec | /webmcp |

地址与表 20-1 示例位置列同名，路由定义即清单 20-7（`src/app/app.routes.ts`，与章围栏逐字一致）。

## 官方文档核对结果（2026-12-28，angular.dev 当期）

- **Agent Skills**（angular.dev/ai/agent-skills + github.com/angular/skills）：官方定义=Angular 团队维护的 **AI 编码代理技能包**（angular-developer、angular-new-app 两个），安装方式 `npx skills add https://github.com/angular/skills`。与清单 20-5「结构化清单文件 JSON（name/description/when_to_use/inputs）」**字段级不符**——20-5 为形态示意（章内已声明字段名不符按回执修正）；20-5 的四字段与 Anthropic 系 Agent Skills 的 SKILL.md frontmatter（name/description 等）思路同源，但 Angular 官方技能包实际以指令文档形态分发，`when_to_use`/`inputs` 非官方字段。
- **WebMCP**（angular.dev/ai/webmcp）：官方定义=「提议中的 Web 标准，让 Web 应用向浏览器内原生运行的 AI 代理暴露结构化工具」，Angular 提供**实验性**支持（与表 20-1「官方文档口径」一致）。注册形态是**代码级 ToolDescriptor**（name/description/inputSchema(JSON Schema)/execute 回调），**不是 JSON 清单文件**——清单 20-6 为形态示意；工具注册入口=`provideExperimentalWebMcpTools`（app providers 或路由 providers）与 `declareExperimentalWebMcpTool`（注入上下文内）。20-6 的 `{tools:[{name,description}]}` 与 ToolDescriptor 字段名 name/description 同名，但 execute/inputSchema 两字段与代码级注册形态在骨架里未体现。
- 换栏记录：本轮无升降栏——三项左栏复测通过维持左栏，三项右栏按章维持右栏（升栏材料已记回执，裁决归 writer/编排层）。

## 逐字一致性（E15 机扫凭据）

- 清单 20-7 ↔ `src/app/app.routes.ts`：29/29 行逐字全等。
- 清单 20-8 ↔ `src/app/features/signal-forms/signal-forms-page.ts`：13/13 行逐字全等。
- 清单 20-9 ↔ `src/app/features/service-decorator/service-decorator-page.ts`：18/18 行逐字全等。
- 清单 20-5/20-6 ↔ 工程清单 JSON：deep-equal = True/True。
- 清单 20-4 ↔ `angular-aria-page.html`：壳体逐字含入（fence body contained = True）。
- 清单 20-1 template 体 ↔ `signal-forms-page.html`：内容逐行一致，仅缩进差（围栏带模板字面量缩进 4/6 空格，html 件顶格 0/2 空格）。

## 装配补齐件清单（非章内围栏件）

`app.config.ts`（provideRouter(routes)）、`app.ts`/`app.html`（六页导航+router-outlet）、`main.ts`/`index.html`/`styles.css`、各页 html 模板、`exporter.service.ts`（@Service() 自动提供形态）、`report.service.ts`（清单 20-3 形态+@Service() 装饰补齐：injectAsync 只能在注入上下文调用，ReportService 须经 DI 构造，章内 20-3 为讲解片段无装饰器）、`skills-manifest.json`/`webmcp-tools.json`、六个 spec 文件。tsconfig 相对 ch13 惯例增 `resolveJsonModule: true`（JSON 清单 import 所需）。
