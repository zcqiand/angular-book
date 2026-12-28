# lab/ch18/http-resource-demo

第 18 章「HTTP 与数据获取」实测工程：HttpClient + functional 拦截器、httpResource() 四态、五档 AppError 映射、全局 ErrorHandler、三件套模板。Angular 22.3.x（zoneless），vitest 浏览器模式实测。

## 实测结论速览（对照 MANIFEST 实测清单 8 条）

| # | 清单项 | 实测结果 |
| - | ------ | -------- |
| 1 | 清单 18-8~18-11 落盘编译 | 18-8/18-9 逐字编译通过；**18-10/18-11 逐字件在 strictTemplates 下编译不过（差异申报 D1）**，交付态以 `contracts-page.build.*` 可编译版接线，逐字件原样保留。补齐件 contract.model.ts / auth.service.ts（token() 信号）/ report.service.ts（report() POST /api/report）/ mock-backend.interceptor.ts（/api 前缀拦截+档位开关）/ app.config.ts 全部落位 |
| 2 | defaultValue 签名与行为 | 签名实测存在：`HttpResourceOptions.defaultValue?: NoInfer<TResult>`（@angular/common/types/http.d.ts:2580，@publicApi 22.0，注释「Value that the resource will take when in Idle or Loading states」）。行为实测：加载完成前 `value()` 返回初始值 `[]`、`isLoading()` 为真（spec 断言）；**error 态 defaultValue 不豁免——`value()` 照样抛 `ResourceValueError`**（实现处 `_resource-chunk.mjs`：loading 有 error 才回退 defaultValue，error 态直接 throw）。正文 f04「加载完成前 value() 先返回初始值」与实测相符 |
| 3 | 四态/eager/自动取消 | 组件创建即请求（mockLog 在 detectChanges 后即 1 条，无须订阅动作）；依赖信号变化时旧请求在收到回执前被取消（mock teardown 登记 `mockCancels=['/api/contracts?id=1']`）并按新参数改发（第 2 条日志 url=id=2）。isLoading 进出场：loading（进场，hold 档实测）→ resolved/error 退场，reload 时经 reloading 态仍算 loading（isLoading 为真） |
| 4 | hasValue() 守卫 | error 态 `hasValue()===false`；`value()` 抛错（`ResourceValueError`，message=「Resource is currently in an error state (see Error.cause for details)…」，cause=AppError），**defaultValue 已设也不例外**。正文 f04「请求失败时读 value() 会在运行时抛错」实测成立，且比正文更强：设置 defaultValue 也免除不了 |
| 5 | 拦截器顺序 | 请求按数组顺序穿过（req-a→req-b）、响应反序回来（res-b→res-a），HttpResponse 事件过滤后计数（拦截器链对一次成功响应收到 HttpHeaderResponse+HttpResponse 两个事件）。旁证：mock 收到的请求已带 Authorization 头（authInterceptor 在 mock 上游）、错误响应到组件时已是 AppError（errorInterceptor 在 mock 下游） |
| 6 | 五档映射 | 0/401/403/404/500 逐档直驱断言（status/message/retryable 三字段），408 落 default 分支（翻译不改状态码，retryable=true）；**error() 运行时是拦截器抛出的 AppError 原对象**（500 档 spec 读到 message「服务暂不可用，请稍后重试」、retryable=true）。0 档脚本触发 = `setMockTier('0')`（HttpErrorResponse status 0），手动断网演示见下触发路径；408 档练习按脚本触发（`setMockTier('408')`）后复原（`setMockTier('200')`）已在 spec 实证 |
| 7 | reload() 重试 | 500 错误态 reload → 按原请求重发（url 不变）→ 200 回执后 value() 更新 3 条、error() 退场；再次失败 reload → 错误态刷新为最新文案。mock 日志 tier 序列 `['500','200','500']` 即成功/再次失败两条回执。retryable 驱动按钮：500 渲染出「重试」按钮且点击后列表出现，401 不出现按钮（render spec 断言） |
| 8 | GlobalErrorHandler 测试 | ①令牌替换：`TestBed.inject(ErrorHandler) instanceof GlobalErrorHandler` 为真；②直接调用 `handleError(new Error(...))` → `ReportService.reports()` 收到原错误对象、POST /api/report 进 mock 日志；③未捕获错误路径：事件处理器抛错 → handleError 被调用且 report 收到（见下「重抛现象」）；④**清单 18-6 原版写法探针：handleError() 函数体内 `inject(ReportService)` 抛 NG0203**（差异申报 D2），工程版改为字段注入 |

npm test：**5 文件 31 用例全过，EXIT 0**（`_work/test-run-5.log`；前 4 轮迭代日志 test-run-1~4 留档）。ng build：**EXIT 0**（152.81 kB initial，`_work/build-final.log`）。

## 差异申报（交编排层/writer 裁定）

### D1 清单 18-11 在 strictTemplates 下编译不过（State A 实测）

清单 18-8~18-11 逐字落盘后首次构建（`_work/build-stateA.log`）EXIT 1，诊断 3 条逐字：

```text
X [ERROR] TS2532: Object is possibly 'undefined'. [plugin angular-compiler]

    src/app/features/contracts/contracts-page.html:3:28:
      3 │     <p>{{ contracts.error().message }}</p>
        ╵                             ~~~~~~~

X [ERROR] TS2532: Object is possibly 'undefined'. [plugin angular-compiler]

    src/app/features/contracts/contracts-page.html:4:27:
      4 │     @if (contracts.error().retryable) {
        ╵                            ~~~~~~~~~

X [ERROR] TS2339: Property 'retryable' does not exist on type 'Error'. [plugin angular-compiler]

    src/app/features/contracts/contracts-page.html:4:27:
      4 │     @if (contracts.error().retryable) {
        ╵                            ~~~~~~~~~
```

机制两层：
- **窄化层（TS2532）**：`@if (contracts.error())` 的真值窄化不延伸到块内再次出现的 `contracts.error()` 调用（每次调用都是新求值），error() 声明类型 `Signal<Error | undefined>`，块内直读 `.message`/`.retryable` 判 possibly undefined。
- **类型层（TS2339）**：error() 的声明类型是 `Error | undefined`（core d.ts `BaseWritableResource.error`），没有 retryable 字段。

**运行时实态**（spec 500 档实测）：error() 的运行时值确实是 errorInterceptor 抛出的 AppError 原对象（message/retryable/status 三字段全可读）——正文「错误文案直接读 AppError 的 message」运行时成立，但类型层不知道，逐字模板编译不过。可编译修法（工程 `contracts-page.build.ts/html` 已采用，即正文 18.4 节「把状态到视图的映射收敛进 computed」纪律）：组件加 `error = computed(() => this.contracts.error() as AppError | undefined)`，模板 `@if (error(); as err)` 收窄后读 `err.message`/`err.retryable`。

### D2 清单 18-6 原版写法在出口里 inject() 会 NG0203（探针实测）

清单 18-6（讲解片段）把 `inject(ReportService).report(error)` 写在 `handleError()` 函数体内。handleError 由框架在非注入上下文调用，探针类逐字复刻该写法实测抛 `NG0203: inject() function must be called from an injection context`（spec 断言）。工程版 `core/global-error-handler.ts` 改为字段注入（`private readonly reportService = inject(ReportService)`），handleError 内只调 `this.reportService.report(error)`——正文 18.6 节「出口保持轻」语义不变，照抄清单 18-6 会把故障放大一圈（正是正文自己警告的现象）。

### 重抛现象（补充实测记录，非正文冲突）

事件处理器抛错后：框架先调用全局 handleError（report 收到错误），**之后仍把原错误异步重抛给宿主窗口**（vitest 记 unhandled error，测试内 preventDefault 拦截）。与正文 18.6「不吞错误」口径一致——出口只记录上报、不拦截继续传播。

## mock 回执样例与请求日志（MANIFEST 清单项 6）

三接口 `GET /api/contracts`、`GET /api/contracts/:id`、`GET /api/summary`（另有上报接口 `POST /api/report`）。

**200 回执样例**（GET /api/contracts，tier='200'）：

```json
[
  { "id": 1, "name": "华东制造年度服务合同", "amount": 128000 },
  { "id": 2, "name": "华南仓储租赁合同", "amount": 66000 },
  { "id": 3, "name": "云平台运维框架合同", "amount": 214000 }
]
```

GET /api/summary 200：`{ "total": 3, "amountSum": 408000 }`；POST /api/report 200：`{ "ok": true }`。

**404 回执样例**（tier='404' 或 URL /api/contracts/NNN）：

```text
HTTP/1.1 404 Not Found
{"message": "resource not found"}
→ 拦截器映射后组件读到 AppError {status: 404, message: "请求的资源不存在，请刷新后重试", retryable: true}
```

**500 回执样例**（tier='500'）：

```text
HTTP/1.1 500 Internal Server Error
{"message": "mock internal error"}
→ AppError {status: 500, message: "服务暂不可用，请稍后重试", retryable: true}
```

**请求日志**（MockLogEntry，逐条记录发出时间与命中档位，spec 断言 tier 序列即回执对账凭据）：

```json
{ "time": "2026-12-28T…", "method": "GET", "url": "/api/contracts?id=1", "tier": "500", "hadAuthHeader": true }
```

reload 重试实测的 tier 序列 `["500", "200", "500"]`（成功/再次失败各一条回执）；自动取消实测的取消登记 `mockCancels=["/api/contracts?id=1"]`。

## 每档错误的触发路径（手工验证）

| 档位 | 触发路径 | 预期三件套表现 |
| ---- | -------- | -------------- |
| 404 | 访问不存在的合同 id（URL 形如 /api/contracts/999，mock 对 /api/contracts/ 前缀一律 404） | 错误框「请求的资源不存在，请刷新后重试」+ 重试按钮 |
| 500 | 控制台执行 `setMockTier('500')` 后刷新页面（或点重试） | 错误框「服务暂不可用，请稍后重试」+ 重试按钮 |
| 401 / 403 | `setMockTier('401')` / `setMockTier('403')` | 「登录已过期…」/「无权访问…」，无重试按钮（retryable=false） |
| 0 | `setMockTier('0')`（脚本触发，spec 已实证）；或手工断网演示：DevTools Network 面板切 Offline 后刷新 | 错误框「网络不可达，请检查连接后重试」+ 重试按钮 |
| 408 | 练习 1 脚本：`setMockTier('408')` → 文案「请求失败，请稍后重试」+ 重试按钮 → 复原 `setMockTier('200')` | default 档分支，retryable=true |
| 空态 | 成功回执后把 value 置空（`contracts.value.set([])`） | 「暂无合同记录。」，无错误框 |

## 工程文件清单

```text
lab/ch18/http-resource-demo/
├── package.json / angular.json / tsconfig(.app|.spec).json / .gitignore
├── _work/（extract_fences.py + diff_fences.py + build/test 日志 7 件）
├── README.md
└── src/
    ├── index.html / styles.css / main.ts
    └── app/
        ├── app.config.ts（清单 18-1 装配 + ErrorHandler 接入 + 第三条 mock 拦截器）
        ├── app.ts（渲染 <app-contracts-page-build />）
        ├── core/
        │   ├── global-error-handler.ts（工程版：字段注入）
        │   ├── global-error-handler.spec.ts（4 用例）
        │   ├── services/auth.service.ts（token() 信号）
        │   ├── services/report.service.ts（report() → POST /api/report + 本地台账）
        │   └── interceptors/
        │       ├── auth.interceptor.ts（清单 18-8 逐字）
        │       ├── error.interceptor.ts（清单 18-9 逐字）
        │       ├── mock-backend.interceptor.ts（mock 脚本：/api 拦截+档位开关+取消登记）
        │       ├── auth.interceptor.spec.ts（3 用例）
        │       ├── error.interceptor.spec.ts（8 用例）
        │       └── interceptor-order.spec.ts（1 用例）
        └── features/contracts/
            ├── contract.model.ts
            ├── contracts-page.ts（清单 18-10 逐字，未接线，见 D1）
            ├── contracts-page.html（清单 18-11 逐字，未接线，见 D1）
            ├── contracts-page.build.ts / contracts-page.build.html（可编译交付版）
            └── contracts-page.spec.ts（15 用例）
```

## 围栏↔工程逐字 diff（difflib 剥题行，`_work/diff_fences.py`）

```text
清单 18-8 auth.interceptor.ts   围栏 9 行  / 工程 9 行  / 字节 363  vs 363  -> 全等
清单 18-9 error.interceptor.ts  围栏 25 行 / 工程 25 行 / 字节 1106 vs 1106 -> 全等
清单 18-10 contracts-page.ts    围栏 13 行 / 工程 13 行 / 字节 364  vs 364  -> 全等
清单 18-11 contracts-page.html  围栏 17 行 / 工程 17 行 / 字节 423  vs 423  -> 全等
RESULT: 4/4 全等
```

## 版本口径

ng new 同源依赖线：@angular/* 22.3.x（^22.2.0）、vitest 4.1.12（浏览器模式 ChromiumHeadless）、TS ~6.0、Node 24。httpResource/hasValue/defaultValue 主张标注「截至 Angular v22.x」，以本回执为准。
