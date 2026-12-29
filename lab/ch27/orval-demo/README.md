# lab/ch27/orval-demo

第 27 章「前后端联调与 Orval 契约客户端」实测工程：OpenAPI 合约 + orval 7.21.0 生成 Angular 契约客户端 + 三拦截器管线接入 + 契约变更联调闭环 + 范围限定测试。对应《Angular 22 从入门到项目实践》代码清单 27-1 至 27-9。

正文零虚构量化数字的实测归属全部在本文件；差异申报见 `_WORK-W申报.md`（W1-W6）。

## 版本台账与工程类型回执（MANIFEST 第四节第 6 条）

| 项 | 实测值 |
| --- | --- |
| 工程创建方式 | **CLI 生成工程**（`npx @angular/cli@22.3 new orval-demo --defaults --skip-git --style=css --ssr=false`，exit 0） |
| Angular | core 22.3.4 / cli 22.3.2 / build 22.3.2（zoneless，无 zone.js） |
| TypeScript | ~6.0.2 |
| vitest | package.json `^5.0.0`，实装 **5.1.2**（vitest run 报头 `RUN v5.1.2`） |
| Node / npm | v24.15.0 / 11.12.1，registry=registry.npmmirror.com |
| orval | `npm install -D orval@^7.21.0` 实装 **7.21.0** |

**vitest 工程类型回执（销账用）**：本工程为 CLI 生成工程（ng new），按表 23-2 双口径落在 **CLI 生成工程 → vitest ^5.0.0 线**，实测版本 **5.1.2**。正文 27.6 双口径并写句「以该工程 README 实测记录为准」以本条为准。

## MANIFEST 第四节 7 条实测归属

| # | 清单项 | 实测结果 |
| - | ------ | -------- |
| 1 | orval 实跑生成命令输出原文（27-3/27-9） | 见下「orval 安装与生成」；两次实跑（v1 生成 + 变更后重生成）输出一致 |
| 2 | 生成实物与 27-5/27-6 一致性核对 | **有差异，W 申报 W2/W3**（以生成实物为准）；27-6 不变项 3 处核对点实测成立 |
| 3 | 契约变更闭环读数 | 见下「契约变更联调闭环读数」，正文未写任何数字，全部在此 |
| 4 | 范围限定测试输出原文 | 见下「范围限定测试」，4/4 过 EXIT 0 |
| 5 | HttpTestingController 集成断言 | 见同节：/api 前缀 + Authorization 头同时断言过 + 401 跳登录同批验证 |
| 6 | vitest 工程类型回执 | 见上「版本台账」，CLI 生成工程 / vitest 5.1.2 |
| 7 | orval ^7.21.0 安装实跑 | 见下「orval 安装与生成」 |

## orval 安装与生成（清单 27-3 / 27-9）

```text
npm install -D orval@^7.21.0
→ added 330 packages in 6m
→ node -e require('./node_modules/orval/package.json').version → 7.21.0
```

生成命令（v1 首生成与变更后重生成输出原文一致）：

```text
$ npx orval --config orval.config.ts
🍻 orval v7.21.0 - A swagger client generator for typescript
contracts: Cleaning output folder
🎉 contracts - Your OpenAPI spec has been converted into ready to use orval!
```

生成实物（按围栏 27-4 配置原样——2026-12-29 remediation 前的历史实物，已迁 `_work/exp/old-nested-output/` 留证）：

```text
src/api/index.ts                                              ← workspace 出口
src/api/src/api/endpoints/contracts/contracts.service.ts      ← 双段路径（W2）
src/api/src/api/endpoints/internal/internal.service.ts        ← filters 未排除（W1）
src/api/src/api/model/contract.ts
src/api/src/api/model/contractList.ts                         ← camelCase（W2）
src/api/src/api/model/healthCheck200.ts
src/api/src/api/model/index.ts
src/api/src/api/model/listContractsParams.ts                  ← params 对象类型（W3）
```

> 上树为 remediation 前旧实物（围栏 27-4 初版配置的实产）。正文清单 27-4 经 P220 双改定稿后，工程配置与生成物已按「remediation 重生成回执」节更新，以下表与结论以新实物为准。

## remediation 重生成回执（2026-12-29，正文 P220 双改定稿后 lab 侧重生成）

编排层 P220 双改已落正文定稿（清单 27-4 input 对象形态 + 27-5 新树 + 27-6 实物节选 + 27.6 步骤 3 命令改 `-p tsconfig.app.json` + 27-11 对齐工程版形态），lab 侧按派单四步执行：

1. **orval.config.ts 落盘为清单 27-4 终态同文**：difflib 机扫 **VERBATIM-MATCH**。
2. **重跑生成**（`npx orval --config orval.config.ts`，输出原文）：

```text
🍻 orval v7.21.0 - A swagger client generator for typescript
contracts: Cleaning output folder
🎉 contracts - Your OpenAPI spec has been converted into ready to use orval!
```

3. **新实物**（单段路径 + internal 排除生效，`grep -rn "InternalService|healthCheck" src/api` 实测 0 命中）：

```text
src/api/index.ts
src/api/endpoints/contracts/contracts.service.ts
src/api/model/contract.ts
src/api/model/contractList.ts
src/api/model/index.ts
src/api/model/listContractsParams.ts
```

27-5 示意树 5 个叶条目（endpoints/contracts/contracts.service.ts、model/contract.ts、model/contractList.ts、index.ts）全部在实物中；实物另多 model/index.ts 与 listContractsParams.ts 两件（示意树未列，属正文「实际文件命名以 lab/ch27 的实测记录为准」承接范围，非失配，README 本行即承接记录）。

4. **清单 27-6 的 56 行对新生成文件逐字成立**（difflib 行级子集机扫）：围栏 56 行在新实物 87 行中 **56/56 verbatim 命中、0 行缺失**；被围栏省略的 31 行 = HttpClientOptions interface + observe 'events'/'response' 两个重载 + 尾部 ClientResult/HttpClientOptions 导出 + 空行，与正文 27-6 后的省略声明句逐项吻合。
5. **六围栏机扫复跑（difflib）**：27-1 / 27-4 / 27-7 / 27-8 全文 VERBATIM-MATCH；27-5 全叶条目命中；27-6 子集 56/56。
6. **复验三闸门**（spec import 路径随单段路径更新 2 处）：`npx tsc --noEmit -p tsconfig.app.json` EXIT 0；`npx ng build` EXIT 0（Initial total 221.43 kB）；`npx vitest run src/app/features/contracts` **4/4 EXIT 0**。环境瞬态在册：重生成后首轮与次轮 vitest 均报 forks worker 起飞超时（Timeout waiting for worker，60s 池超时），第 3 轮 4/4 过（26.12s，系统负载高，ng build 同期 34.8s）——与既有判例（重跑即过、多臂并行内存/负载挤压）同族，非代码性。
7. 旧实物 8 文件整体迁 `_work/exp/old-nested-output/` 留证；日志 `regen2-*.txt` 在 `_work/loop/`。

## 契约变更联调闭环读数（表 27-2 六步实测）

| 步骤 | 实测读数 |
| --- | --- |
| 1 改合约 | openapi.yaml **4 处 1 文件**：version 1.0.0→1.1.0、query 参数 page→offset、pageSize→limit、字段 name→title |
| 2 重生成 | `npx orval --config orval.config.ts`，**2141 ms**（含 npx 启动），生成物 0 手改；model 实测已换成 title/offset/limit |
| 3 找失配点 | 裸 `npx tsc --noEmit`：**EXIT 0、0 条、零输出**（solution-style tsconfig files:[] 不检任何文件，W5）；`npx tsc --noEmit -p tsconfig.app.json`：**EXIT 2，1 条 TS2769** @ contracts-page.ts(12,43)（'page' does not exist in type '{ offset?, limit? }'）；`npx ng build`：**EXIT 1，2 条 ERROR** —— TS2769（调用方传参）+ **TS2339 Property 'name' does not exist on type 'Contract'，指向 contracts-page.html:5:13 模板 `c.name`**。日志：`_work/loop/step3-*.txt` |
| 4 修调用方 | **2 文件 2 处**：contracts-page.ts 传参 `{ page: 1, pageSize: 20 }`→`{ offset: 0, limit: 20 }`；contracts-page.html `c.name`→`c.title`。复验：tsc -p EXIT 0、ng build EXIT 0 |
| 5 跑测试 | `npx vitest run src/app/features/contracts` 4/4 过 EXIT 0（见下节） |
| 6 记改动量 | 本表 + 生成路线合计 = 合约 4 处 + 调用方 2 处（2 文件）+ 生成物 0 处；全程约 **50 s**（含快照、两次 ng build、两次 tsc） |

**手写层对照改动量**（对照物 `src/app/core/api/contracts.api.ts`，未参与装配、保留不删）：同一变更需改 **3 文件 ≥5 处**——contracts.api.ts 3 处（Contract.name 字段、list() 签名参数、params 传参）+ 组件传参 1 处 + 模板绑定 1 处，且手写层类型自洽、**编译全程零报错**（失配推迟到运行期，27.2 叙事成立）。

## 范围限定测试（清单 27-9 第 4 条命令）

```text
$ npx vitest run src/app/features/contracts
（Vite config ESM warning 1 条，不影响结果，见 W6）

 RUN  v5.1.2 D:/.../lab/ch27/orval-demo

 Test Files  2 passed (2)
      Tests  4 passed (4)
   Start at  08:30:47
   Duration  1.28s (environment 64%, setup 25%, import 6%, tests 3%, transform 2%)
VITEST_EXIT=0
```

4 用例明细：

1. contracts-page.spec.ts：组件在注入上下文构造即按生成客户端签名发 `GET /api/contracts?offset=0&limit=20`（请求形态）+ flush 后类型断言 `first['title']`、`'name' in first === false`（旧口径字段已不存在，F113 括号访问）。
2. generated-pipeline.spec.ts：**/api 前缀 + Authorization 头同时存在**（`req.request.url === '/api/contracts'` 且 `headers.get('Authorization') === 'Bearer test-token'`），参数 offset/limit 同批断言。
3. generated-pipeline.spec.ts：绝对地址不二次拼接前缀（`http://localhost:3000/health` 原样）。
4. generated-pipeline.spec.ts：401 → `clearSession()` + `router.navigate(['/login'])` 同批断言（auth.token() 为 null + navigate 调 ['/login']）。

## filters 语义实验（W1 证据，`_work/exp/`）

| 配置 | 结果 |
| --- | --- |
| output.filters `{ tags: ['internal'] }`（围栏原样） | internal.service.ts 照常生成（output.filters 被静默忽略） |
| output.filters `{ tags: ['contracts'] }` | internal 照常生成（include 语义也不生效于 output 层） |
| output.filters `{ exclude: { tags: ['internal'] } }` | internal 照常生成（7.21 无此嵌套形态） |
| **input.filters `{ mode: 'exclude', tags: ['internal'] }`** | **internal 正确排除**（无 internal.service.ts / healthCheck200.ts） |

## 直跑 vitest 的工程件（ng test builder 内置、裸 vitest 没有）

- `vitest.config.ts`：environment jsdom + `include: ['src/**/*.spec.ts']`。
- `src/test-setup.ts`：`getTestBed().initTestEnvironment(BrowserTestingModule, platformBrowserTesting(), { teardown: { destroyAfterEach: true } })`——不 init 报「Need to call TestBed.initTestEnvironment() first」。

**迭代坑实录**（首跑 4 失败到 4/4 过的完整过程；step5 日志同文件迭代覆盖，最终版即 `_work/loop/step5-vitest-scoped.txt`，失败细节已摘为上列 6 条）：

1. `destroyAfterEach` 默认 false（v17 起），TestBed 跨测试持久 → 后续 `configureTestingModule` 报 already instantiated；显式 true + `TestBed.resetTestingModule()` 双保险。
2. `TestRequest` 的 url/method/params/headers 须经 `.request` 读（req.url 为 undefined）。
3. `expectOne('字符串')` 匹配**含 query string 的完整 URL**（'/api/contracts' 匹配不到 '/api/contracts?offset=0&limit=20'），用谓词版。
4. EnvironmentInjector 的 API 是 `runInContext`（runInInjectionContext 不是函数）。
5. spec 需显式从 'vitest' 导入 beforeEach（globals 未开）。
6. 根 vitest.config.ts 无 type: module → Vite ESM warning（仅提示，EXIT 0）。

## 围栏逐字契约核对（difflib 机扫）

| 清单 | source | 结果 |
| --- | --- | --- |
| 27-1 | src/app/core/api/contracts.api.ts | **VERBATIM-MATCH** |
| 27-2 | openapi.yaml | 节选一致（实物另含 /contracts/{id} 与 internal /health，MANIFEST 明示完整版义务） |
| 27-4 | orval.config.ts | **VERBATIM-MATCH** |
| 27-6 | src/api/endpoints/contracts/contracts.service.ts | **子集逐字成立**：56/56 行 verbatim 命中、0 缺失；省略面=声明句所列重载与尾导出（remediation 后机扫） |
| 27-7 | src/app/app.config.ts | **VERBATIM-MATCH** |
| 27-8 | src/app/core/interceptors/api-base-url.interceptor.ts | **VERBATIM-MATCH** |

## 工程件清单（盘上非缓存 39 件：含 package-lock.json / README / _WORK-W申报.md，不含 .angular 缓存与 _work/）

合约与配置：openapi.yaml / orval.config.ts / vitest.config.ts / package.json（scripts.generate:api = "orval"）
手写层：src/app/core/api/contracts.api.ts（27-1 对照物，不删）/ core/interceptors/{api-base-url,auth,unauthorized}.interceptor.ts / core/services/auth.service.ts / app.config.ts（27-7）/ app.ts（根壳，渲染 contracts-page）/ src/main.ts
生成层：src/api/**（orval 7.21.0 实产 6 文件，Do not edit manually）
组件与测试：features/contracts/{contracts-page.ts, contracts-page.html, contracts-page.spec.ts, generated-pipeline.spec.ts} / src/test-setup.ts
工作区：`_work/`（loop 日志 + pre-change 快照 + exp 实验 3 组 + old-nested-output 历史实物 8 件；不入库）

## 复跑命令

```bash
npm install -D orval@^7.21.0      # 清单 27-3
npx orval --config orval.config.ts
npx tsc --noEmit -p tsconfig.app.json
npx ng build
npx vitest run src/app/features/contracts   # 清单 27-9
```
