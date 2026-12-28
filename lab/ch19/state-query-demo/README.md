# state-query-demo — 第 19 章实测工程

章：第 19 章「跨层通信与状态管理：服务、信号与 Angular Query」（xr-know-035 批 4 ch019 实测臂）。
清单来源：`chapters/_work/frags-ch019/MANIFEST.md` 实测清单 8 条；回执：`chapters/_work/receipts-ch019/receipt-01.md`。

## 版本口径

- @angular/* 22.3.x 线（^22.3.0，与 ch14 工程同线）；typescript ~6.0.2；vitest ^5.0.0（ng test=unit-test builder，jsdom）；Node 24。
- **@tanstack/angular-query：实装 `npm:@tanstack/angular-query-experimental@5.107.2`**（R2 双口径裁决，见下）。

## 工程结构

```text
src/
├── main.ts                          # 仅引 app.config.ts（清单 19-7 自带 bootstrapApplication）
├── index.html / styles.css
└── app/
    ├── app.config.ts                # 清单 19-7 逐字：provideHttpClient + provideTanStackQuery 并列
    ├── app.component.ts             # App 根组件（挂 ContractsPage）
    ├── core/
    │   ├── interceptors/auth.interceptor.ts    # 沿第 18 章工程口径（清单 18-8 逐字）
    │   ├── interceptors/error.interceptor.ts   # 沿第 18 章工程口径（清单 18-9 逐字）
    │   └── services/auth.service.ts            # token() 信号（auth.interceptor 依赖）
    ├── mock/backend.ts              # /api 前缀拦截 + 档位开关 + 请求日志（时间/方法/路径/状态/触发动作）
    ├── state/
    │   ├── filter.store.ts          # 清单 19-8 逐字（FilterStore）
    │   ├── filter-store.spec.ts     # 3 用例
    │   └── readonly-probe.broken.ts # 直写 keyword.set() 编译期探针（*.broken.ts 约定排除）
    └── features/contracts/
        ├── contract.model.ts        # Contract / CreateContract
        ├── contracts-page.ts        # 清单 19-9（两行工厂形态修正，见差异 D2）
        ├── contracts-page.broken.ts # 清单 19-9 逐字原版（排除，探针证据）
        ├── contracts-page.html      # 清单 19-10 逐字
        ├── contracts-page.spec.ts   # 5 用例（三态/键依赖/闭环次数/两失败档）
        ├── prefix-invalidation.spec.ts # 2 用例（前缀匹配）
        └── optimistic-update.spec.ts   # 3 用例（乐观更新钩子）
```

tsconfig.app.json / tsconfig.spec.json 沿 ch14 口径（strict:true + strictTemplates:true）；另加 tsconfig.probe.json（把 *.broken.ts 纳入 tsc 抓诊断，`npx tsc --noEmit -p tsconfig.probe.json`）。

## mock 挂载口径

清单 19-7 的 app.config.ts 逐字保留（拦截器链只有 auth/error），**mockBackendInterceptor 不进主装配**：测试装配挂链尾（`withInterceptors([authInterceptor, errorInterceptor, mockBackendInterceptor])`），使第 18 章错误映射作用于 mock 回执；运行时整页跑通需把它插进 app.config.ts 的 withInterceptors 链尾（mock 短路 /api，排其后的拦截器不再经过）。

档位开关（BackendMode）：`'ok' | 'fail_get' | 'fail_post'`；错误码只用 mock 三档 200/500/404，不虚构后端错误码（与第 16、18 章口径一致）。请求日志字段=time/method/path/status/action，触发动作由测试侧 `queueActions()` 预排队列标注。

## R2 包名双口径核对（package.json 实物）

- `@tanstack/angular-query` 在 npm 全系版本（5.0.0-rc.0 ~ 5.109.0）**一律工厂形态**：`provideTanStackQuery(() => new QueryClient())`、`injectMutation(() => ({...}))`。清单 19-2/19-7 的 `provideTanStackQuery(new QueryClient())` 在主包上**任何版本编译不过**（TS2345，见探针诊断）。
- `provideTanStackQuery(queryClient: QueryClient | InjectionToken<QueryClient>, ...)`（直传实例，与正文装配句吻合）只存在于社区包名 **@tanstack/angular-query-experimental**（5.62.0 ~ 5.107.2 实查）。
- 裁决：按 MANIFEST 预设路径「若实装为 -experimental 按回执口径修正记录」——package.json 实物记 `\"@tanstack/angular-query\": \"npm:@tanstack/angular-query-experimental@5.107.2\"`（npm 别名），**import 路径 '@tanstack/angular-query' 与正文逐字一致**，包体实装 -experimental。5.107.2（2026-11-17，与主包 5.0.0 稳定版同日）peer deps `@angular/* >=16`，Angular 22 满足。
- 正文「^5.0.0-rc.5 预发布版」注记在实装侧不可用：caret 范围现解析到稳定版 5.109.0（其 API 与 rc 相同仍是工厂），rc 只有精确版本号可钉；且 rc.5 的装配形态同样收工厂。**此差异记回执 D1，正文修法候选：装配句改 -experimental 包名或改工厂形态。**

## 编译期探针诊断原文（npx tsc --noEmit -p tsconfig.probe.json）

```text
src/app/features/contracts/contracts-page.broken.ts(31,5): error TS2353: Object literal may only specify known properties, and 'mutationFn' does not exist in type '() => CreateMutationOptions<unknown, Error, void, unknown>'.
src/app/features/contracts/contracts-page.broken.ts(42,29): error TS2345: Argument of type '{ name: string; }' is not assignable to parameter of type 'void'.
src/app/state/readonly-probe.broken.ts(14,25): error TS2339: Property 'set' does not exist on type 'Signal<string>'.
```

- TS2353/TS2345：清单 19-5/19-9 直传对象形态 `injectMutation({mutationFn, onSuccess})` 在两包全系版本均为编译错误；交付版改 `injectMutation(() => ({...}))` 工厂（唯一形态修正，语义零变）。
- TS2339：asReadonly() 只读语义实测成立——组件外直写 `keyword.set()` 编译期报错（f03/f08 主张）；模板调 `filter.setKeyword('')`（清单 19-10）随 ng build strictTemplates:true 编译通过，运行时 filter-store.spec 用例断言 keyword 信号面无 set 方法。

## 实测结论对照（8 条）

| # | 清单项 | 结果 |
| - | ------ | ---- |
| 1 | 四文件落盘编译通过+补齐件 | ng build EXIT 0（415.08 kB initial，strict+strictTemplates:true） |
| 2 | R2 包名双口径 | 实装 -experimental@5.107.2 别名，见上节；差异 D1 |
| 3 | asReadonly 只读语义 | 成立：直写编译期 TS2339；模板调 setKeyword 合法（build 过+spec 过） |
| 4 | 键依赖取数 | 成立：keyword 变化触发新键 GET（q=甲），旧键 ['contracts',''] 缓存保留（getQueryData 实读）；三态 isPending/isError/data 分支渲染实测 |
| 5 | 闭环请求次数 | **成立：POST 1 次、列表 GET 重取 1 次**（请求日志逐条实读，见下）；POST 失败档 onSuccess 不触发、无重取 GET |
| 6 | 前缀匹配 | 成立：['contracts'] 失效命中 ['contracts',''] 与 ['contracts','甲']，不影响 ['users']；['contracts','不存在的词'] 不命中任何实际键（练习 3 对照基线成立） |
| 7 | 乐观更新钩子 | 行为成立（onMutate 直写先于 POST 回执→闪现；onError 快照回滚→条目消失；onSettled 照常失效重取）；两处编译形态差异记 D2/D3 |
| 8 | npm test 记录 | **13/13 用例全过，4 文件，EXIT 0**（vitest 5.x unit-test builder，jsdom） |

### 闭环请求日志（实测原始记录，另存 _work/log-sample.out.txt）

```json
[
  { "time": "13:04:04.260", "method": "GET", "path": "/api/contracts?q=", "status": 200, "action": "初始加载" },
  { "time": "13:04:04.283", "method": "POST", "path": "/api/contracts", "status": 200, "action": "表单提交（新增合同 POST）" },
  { "time": "13:04:04.284", "method": "GET", "path": "/api/contracts?q=", "status": 200, "action": "失效后列表重取" }
]
```

新增 1 次（POST）、列表重取 1 次（GET）与 19.5 节口径一致。重取在途瞬间客户端 data 仍为旧列表（2 条），新数据到达后整体替换为 3 条——与「正在展示的旧列表保持可见，新数据到达后整体替换，界面不闪空」实测吻合。

### 两接口回执样例（200 与失败各一）

- GET 200：`[{ "id": 1, "name": "合同甲" }, { "id": 2, "name": "合同乙" }]`
- GET 500（fail_get 档，经 errorInterceptor 映射）：`{ "status": 500, "message": "服务暂不可用，请稍后重试", "retryable": true }`
- POST 200：`{ "id": 101, "name": "合同丙" }`
- POST 500（fail_post 档，经 errorInterceptor 映射）：`{ "status": 500, "message": "服务暂不可用，请稍后重试", "retryable": true }`，失败后列表不重取、保持原样。

### 口径注记

- spec 侧 QueryClient 传 `defaultOptions: { queries: { retry: false } }`：TanStack 默认失败重试 3 次会污染失败样例日志；成功闭环的「POST 1 次、GET 重取 1 次」与 retry 无关。清单 19-2/19-7 的 `new QueryClient()` 不带 options，spec 装配属测试口径，非正文矛盾。
- query 参数经 HttpUrlEncodingCodec 编码（日志里 `q=%E7%94%B2` 即「甲」），断言以 decodeURIComponent 后口径记录。
- 乐观更新 spec 用 spec 侧 hold 拦截器延迟 /api 请求 120ms 制造在途窗口，确定性观测「闪现」：POST 在途时缓存已见新条目（直写先发），失败档 500 到达后 onError 回滚（条目消失），onSettled 失效带动重取。cancelQueries 实测：缓存层取消使在途查询回 idle，mock 层被取消的请求仍完成回执（缓存层取消与 HTTP 层分离）。

## 差异申报（详见 receipt-01）

- D1 装配形态：主包全系工厂形态，正文装配句只在 -experimental 成立（R2 修正记录已落 package.json 实物）。
- D2 mutation 形态：`injectMutation({...})` 直传对象全系编译错误，须 `injectMutation(() => ({...}))`（清单 19-5/19-9 及 19-6 同病）。
- D3 乐观直写类型：清单 19-6 把无 id 的 CreateContract 直写进 Contract[] 缓存（TS2345），且条目无 id 会波及 `@for track c.id`（练习 4 需补临时 id 或断言收窄）。
- D4 键位错配：清单 19-6 缓存直写键为裸键 ['contracts']，与清单 19-3/19-9 页面查询键 ['contracts', keyword] 不一致——照抄到带筛选词的页面上乐观直写不落在列表键上；实测 harness 以裸键查询对齐骨架口径。
