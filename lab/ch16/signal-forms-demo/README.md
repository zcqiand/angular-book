# lab/ch16/signal-forms-demo — Signal Forms 注册表单实测工程（Angular 22.3.4）

用途：第 16 章「表单进阶：Signal Forms 与校验」注册表单全链路实测工程（字段建模、schema 校验、条件字段、异步校验、提交闭环）。
生成方式：手工装配（脚手架复制自 lab/ch14 的 CLI 生成工程，src 整体重写；standalone、zoneless——依赖清单不含 zone.js，即 zoneless 运行时盘上证据；沿 lab/ch13/ch14 工程惯例）。

实测环境（2026-12-28，本机）：

- Node v24.15.0 / npm 11.12.1（registry: registry.npmmirror.com）
- @angular/* 22.3.4（@angular/forms 22.3.4，Signal Forms API 实装；version-lock 双口径补记之 ①CLI 生成工程口径）
- TypeScript ~6.0.2、vitest 5.1.2（CLI 生成口径：`test: ng test`，builder=`@angular/build:unit-test`，jsdom）

## 目录结构

```text
src/app/
├── app.config.ts               # provideHttpClient(withInterceptors([mockApiInterceptor]))；路由占位（routes: []）
├── app.routes.ts               # 路由占位（第 17 章接手路由）
├── app.ts / app.html           # 装配页，挂 <app-register-form />
├── app.spec.ts                 # vitest 单测（2 条）
└── register-form/
    ├── register-form.ts        # 清单 16-11 工程适配版（3 处偏差，见下文）
    ├── register-form.broken.ts # 清单 16-11 逐字存档（不进编译，tsconfig.app.json exclude）
    ├── register-form.html      # 清单 16-12 工程适配版（1 处偏差）
    ├── register-form.scss      # 演示样式（章内无清单，工程自备）
    ├── register-form.spec.ts   # vitest 单测（14 条，覆盖 MANIFEST 实测清单 7 项）
    ├── mock-users.ts           # 清单 16-13（与章定稿逐字一致）
    ├── mock-api.interceptor.ts # 清单 16-14 工程适配版（1 处偏差）
    └── mock-api.interceptor.broken.ts # 清单 16-14 逐字存档（不进编译）
```

## 构建/测试结果（2026-12-28 实测）

- `npx ng build` → **EXIT 0**（Initial total 311.47 kB）
- `npx ng test --no-watch` → **EXIT 0，2 文件 16 用例全过**（vitest 5.1.2 + jsdom，Duration ≈6.3s）
- 注：任务卡所写 `--browsers=ChromiumHeadless` 在 vitest builder 下不可用（需 @vitest/browser-playwright 等浏览器模式包），回退 builder 默认 jsdom 环境，结果等效记录。
- 清单 16-11/16-14 逐字原样（.broken.ts 存档态）编译**不过**（4 个 TS 错误），适配版才 EXIT 0——偏差逐条见下文与 `chapters/_work/receipts-ch016/receipt-01.md`。

## npm start 演示步骤

`npm start` 后打开 `http://localhost:4200`，离网可跑（用户名检查请求由 mock 拦截器接住）：

1. **字段建模与同步校验**（16.3/16.4）：用户名留空失焦 → 「用户名必填」；输入 `ab` 失焦 → 「用户名至少 3 个字符」；邮箱输入非法格式失焦 → 「邮箱格式不正确」。
2. **条件字段**（16.5）：账号类型保持「个人」→ 企业名称整个不渲染；切「企业」→ 出现且空值报「企业名称必填」；输入企业名称后切回「个人」再切回「企业」→ 已输入的值保留（演示工程选择保留策略）。
3. **异步校验与校验中**（16.6）：用户名输入 `admin` 或 `angular`（占用名单）→ 约 0.3 秒防抖后出现「正在检查用户名可用性……」→ 约 0.6 秒后红字「用户名 admin 已被占用」；期间提交按钮短暂禁用（`[disabled]="!profileForm().valid()"`）。
4. **提交闭环**（16.7）：全部字段有效后提交 → 「注册成功。」，表单复位回填初始值；用户名输入 `fail` 提交 → 「保存失败（mock：服务端返回冲突文案）」，表单不复位。

## 提交与错误回显实测现象（16.7/16.4 口径核对）

- 提交按钮 `!profileForm().valid()` 挂禁用：同步错误、异步校验中（pending）两种状态都会禁用，实测成立（spec 断言 450ms 在途窗口 disabled=true）。
- pending 三态：校验中 `valid()=false 且 invalid()=false 且 errors()=[]`，实测成立（三态同时断言）。
- 错误回显链路 touched+invalid+errors：`markAsTouched()` 根节点默认级联全部子字段（含 descendants），回显随 touched+invalid 浮现，实测成立。
- 在途改值：第一发请求未落地前改值，旧回执不落地（`admin` 占用错误被 `userok` 的成功回执取代），实测成立。
- reset()：清 touched/dirty 并按传入值回填，回填空值后 required 重新生效，实测成立。
- 无效提交：action 不执行、全部字段标记已触碰（submit() 源码 `node.markAsTouched()` 先于 shouldRunAction 判定），实测成立。

## 章内口径偏差（实测发现，记回执不改章）

| # | 章内位置 | 章内写法 | 实测结论 | 工程适配 |
| - | -------- | -------- | -------- | -------- |
| D1 | 清单 16-11（及 16-7 讲解片段同写法） | `value ? ... : undefined` 与 `encodeURIComponent(value)`、`` `${value}` `` | `FieldContext.value` 是 `Signal<string>`，缺 `()` → TS2345 编译失败；按章内写法工程完全无法构建 | 补 3 处 `value()`（register-form.ts 2 行） |
| D2 | 清单 16-11 validateHttp 选项 | 只列 request/onSuccess/debounce | 22.3.4 中 `onError` 为**必填**（HttpValidatorOptions 类型要求，signals.d.ts:468）→ TS2345 | 补 `onError: () => null` |
| D3 | 清单 16-11 action | `this.serverError.set(resp.message)` | `message?: string` 写入 `WritableSignal<string>` → TS2345 | 补 `?? ''` |
| D4 | 清单 16-12（16-4 讲解片段与 16.4 正文句同病） | `[disabled]="!profileForm.valid()"` | `FieldTree` 是「可调用 + 子字段」类型，`valid()` 挂在 FieldState 上，根字段须 `profileForm().valid()` → 模板编译 TS2339 | 补 `()` |
| D5 | 清单 16-14 | `return of(body).pipe(delay(600))` | 元素类型非 `HttpEvent` → TS2322；运行时裸对象也过不了 HttpClient 事件流 | 包 `new HttpResponse({ body })` |

观察项（非编译错误，行为口径）：

- **dirty() 口径**：程序化 `value.set()` **不**置 dirty；dirty 只在控件路径（UI 键入 `controlValue.set`）置位。16.3「dirty() 记录值是否被改过」在 UI 场景成立、程序化写值场景不成立（spec 注记）。
- **request 返回 undefined 跳过校验**：在本表单中被同步校验门槛掩蔽（空值时 required 先败、异步不启动）；清空实测无新请求发起（450ms 窗口 pending=false 断言）。
- **disabled()/readonly() 同族**：禁用/只读字段不参与校验、不阻塞父表单，实测成立（16.5 一句提及，行为吻合）。
- **debounce 'blur' 取值**：输入途中不发请求、失焦即提交校验，实测成立（BlurHost 键入→无 pending→blur→校验跑通）。
- **checkUsernameResponse 断言**：编译器未判定多余（`resp` 形参类型为 `unknown`），保留章内写法。
