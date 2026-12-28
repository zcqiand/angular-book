# di-three-tier —— 第 11 章三层依赖图验证工程

第 11 章「依赖注入与 inject()、@Service()、injectAsync()」的独立验证工程（手装工程，沿 version-lock.json 语义范围，vitest ^4.0.8 + @angular/build:unit-test 口径）。

## 依赖图与文件布局

src/app/ 三个目录对应三层 provider：

- 根级：`core/config.service.ts` —— `ConfigService` 以 `@Injectable({ providedIn: 'root' })` 声明，全应用 1 份；`APP_CONFIG` 令牌带 `optional: true` 读取，工程内无覆盖 provider，回退内置默认值。
- 功能级：`features/report/` —— `report.routes.ts` 在 report 路由的 `providers: [ReportStore]` 挂载功能级实例；`report-store.ts` 不写 providedIn；`report-page.ts`（补齐件）以 inject() 字段初始化取用。
- 组件级：`shared/report-toolbar/` —— `report-toolbar.ts` 在 `@Component.providers` 写 `LocalStateService`（`local-state.service.ts`，补齐件，@Injectable() 无 providedIn）；app.ts 放两枚兄弟工具条。

## 运行

```
npm install
npm test      # ng test（@angular/build:unit-test，vitest 4.1.12，一次跑完不进 watch）
npm run build # ng build
```

实测版本（2026-12-28）：Node v24.15.0、Angular CLI 22.3.2、@angular/core 22.3.4、@angular/router 22.3.4、TypeScript 6.0.3、vitest 4.1.12（package.json 声明 ^4.0.8）。

## 验收 4 步与实测现象

第 1 步：打开页面，根级 ConfigService 全应用一份 —— 标题 `di-three-tier` 与两枚工具条的 appName 同源（app.ts 与 report-toolbar.ts 均经 inject(ConfigService) 字段初始化取用根级实例；替换验证见清单 11-12 用例 1）。

第 2 步：进入 report 路由，观察功能级 ReportStore 的建立/销毁时机 —— **实测发现与默认预期不同，两条现象并存**（实验件 `src/app/experiments/report-store-lifecycle.spec.ts`，RouterTestingHarness 双导航对照）：

- 默认 `provideRouter(reportRoutes)`（本工程 app.config.ts 的装配口径）：离开 report 路由时路由组件销毁（report-page 的 DestroyRef 观测件 destroyed 置 true），但路由注入器**不**销毁——再次进入 /report 时 ReportStore 是**同一实例**，此前 addRow 的数据仍在（1 行）。Angular 22.2 起「自动销毁未使用路由注入器」改为 **opt-in 特性 `withAutoCleanupInjectors()`**（router types 原文："Enables automatic destruction of unused route injectors... This feature is opt-in"，@publicApi 22.2），默认不启用。
- `provideRouter(reportRoutes, withAutoCleanupInjectors())`（实验件对照模式）：离开路由时路由注入器销毁、ReportStore 随之销毁，再次进入时**新实例**、rows 回到初值（0 行）——即清单 11-9/11-10 注释描述的「随路由建立/离开销毁」现象，在 v22.3.4 上须加该特性才成立。

第 3 步：点按其中一枚工具条的「加 1」，另一枚保持不变 —— 兄弟组件互不共享 LocalStateService（清单 11-12 用例 2 实测通过：一方 bump 后另一方 count() 仍为 0）。

第 4 步：运行清单 11-12 的测试 —— 两条断言通过（useValue 覆盖 ConfigService 读到 test-app；兄弟实例互不共享），全工程 11/11 用例通过（含实验件 9 条）。

说明：vitest 环境以测试替代浏览器人工点击；第 2 步为 RouterTestingHarness 双导航对照实测，非人工目测。

## 实测读数（实验件 src/app/experiments/，2026-12-28）

1. **@Service() 可用性**：`import { Service } from '@angular/core'` 编译通过，core 22.3.4 类型面 `declare const Service: ServiceDecorator`（@publicApi）。无参 `@Service()` 声明后 `TestBed.inject` 可取实例且两次注入同一实例（自动 provided，根级语义）；组件不经 providers 直接注入该服务亦可用。装饰器选项面：`{ autoProvided?: true }` / `{ autoProvided: false }` / `{ factory: () => T }`。
2. **injectAsync() 调用形态**：core 22.3.4 类型面签名（清单 11-7 形态据此修正认知）——
   `injectAsync<T>(loader: () => Promise<ProviderToken<T>> | Promise<DefaultExport<ProviderToken<T>>>, options?: InjectAsyncOptions): () => Promise<T>`
   即 loader 返回「Promise 包裹的令牌（类）」，返回值是**取件函数**：字段存函数，调用 `await svc.exporter()` 才取得实例。实测载体：`report-export.service.ts` 按清单 11-7 形态写 loader（动态 import 返回 HeavyExporter 类），编译通过、调用返回实例且两次调用同一实例（auto-provided 根级缓存）。d.ts 另注明：懒加载要求被注入服务为 auto-provided（`@Service()` 或 `@Injectable({ providedIn: 'root' })`），并支持 `{ prefetch: onIdle }` 选项。
3. **脱离注入上下文调用 inject()**：错误原文（2026-12-28 实测）：
   `NG0203: The `_CounterStoreSvc` token injection failed. `inject()` function must be called from an injection context such as a constructor, a factory function, a field initializer, or a function used with `runInInjectionContext`. Find more at https://v22.angular.dev/errors/NG0203`
4. **optional 缺失返回值**：无 provider 时 `inject(TOKEN, { optional: true })` 返回 **null**（isNull=true、isUndefined=false，读数落 `_work/experiment-readings.txt`）；core d.ts 原文 "`null` if the token is not found and optional injection has been requested"。`?? DEFAULT_CONFIG` 对 null/undefined 均回退，ConfigService 行为不受影响（实测 appName='di-three-tier'）。

## 待裁决项（编排层 b 方案已裁决，2026-12-28 落地）

- 清单 11-8 注释「交回 undefined」：工程侧注释已改「交回 null（lab/ch11 实测：isNull=true）」，与清单 11-5「返回 null」及实测一致；清单侧由正文 fixer 臂同步。
- 「随路由销毁」表述：工程 app.config.ts 已挂 `provideRouter(reportRoutes, withAutoCleanupInjectors())`（opt-in，@publicApi 22.2），实测离开路由销毁 ReportStore、重进重建且 rows 归零；清单侧随裁决同步。
- 清单 11-7 形态注释「工厂返回 Promise」大体成立，但字段实际是取件函数 `() => Promise<T>`，且 loader 须返回令牌（类）而非实例；loader 的 async/await import 写法可编译可运行，注释口径由编排层裁。

## 工程结构与补齐件

清单 11-8~11-13 六文件逐字落盘（编排层机检 diff PASS）；补齐件：`features/report/report-page.ts`、`app.config.ts`（provideRouter(reportRoutes)）、`shared/report-toolbar/local-state.service.ts`；实验件（仅测试用，不进正文）：`src/app/experiments/` 下 heavy-exporter.ts、report-export.service.ts、di-experiments.spec.ts、report-store-lifecycle.spec.ts。清单 11-12 未显式 import vitest 的 describe/it/expect：@angular/build unit-test 的 vitest 插件写死 `globals: true`，tsconfig.spec.json types 补 `vitest/globals` 后逐字文件可编译可运行。
