# vitest-testbed-demo

第 23 章配套测试工程：Vitest + TestBed 组件单元测试、HttpTestingController 登录/列表/错误三条链路集成测试、npm test 与 CI 运行命令。对应《Angular 22 从入门到项目实践》代码清单 23-1 至 23-10。

## 版本实测（2026-12-28 实装登记）

| 项 | 版本 |
| --- | --- |
| node | v24.15.0 |
| npm | 11.12.1 |
| @angular/core | 22.3.4（^22.3.0 语义范围） |
| @angular/build / @angular/cli | 22.3.2 |
| vitest | 4.1.12（^4.0.8 语义范围，表 23-2 手装口径） |
| jsdom | 30.1.3（^30.0.0 语义范围） |
| typescript | 6.0.3（~6.0.0） |

## 复现步骤

```bash
npm install
npm test -- --watch=false
```

`--watch=false` 关闭 builder 默认的监视模式；`--` 后参数原样传给底层测试执行器。

## 期望输出（2026-12-28 实跑原文）

```text
> vitest-testbed-demo@0.0.0 test
> ng test --watch=false

❯ Building...
✔ Building...
Application bundle generation complete. [2.382 seconds] - 2026-12-28T16:01:39.754Z

 RUN  v4.1.12 D:/qiand-life/1-projects/xr-knowledge-suite/output/xr-know-035/code/angular-book/lab/ch23/vitest-testbed-demo

 Test Files  3 passed (3)
      Tests  7 passed (7)
   Start at  00:01:40
   Duration  3.27s (transform 150ms, setup 2.70s, import 105ms, tests 202ms, environment 5.76s)
```

退出码 0。7 条用例 = 清单 23-4 三条（组件单元）+ 清单 23-6 一条（登录链路）+ 清单 23-8 三条（列表/错误/重试链路）。

2026-12-29 围栏修正（清单 23-8 两处 Fixture→ComponentFixture，与 lab spec 同步，删 src/testing/fixture-compat.d.ts shim）后复跑 npm test -- --watch=false：exit 0，Tests 7 passed (7)；difflib 对账脚本复跑全绿。

## 工程内补齐文件说明（非清单围栏）

- `src/main.ts`、`src/app/app.config.ts`、`src/app/app.ts`、`src/index.html`、`src/styles.css`：应用启动基座，zoneless 口径（测试 spec 不继承启动配置，HTTP 依赖在各 spec 的 providers 数组现场装配）。
- tsconfig.spec.json 的 types 含 `vitest/globals` 与 `node`（第 21/22 章同款基座，规避 TS2591）。

## CI 运行命令

`.github/workflows/ci.yml`（清单 23-10 逐字）：push 与 pull_request 触发，Node 24，`npm ci` 后同一条命令 `npm test -- --watch=false`。本地与 CI 共用同一套测试配置。

## 练习记录（第 23.8 节，完成后各记 1 行）

1. 状态徽标渲染断言用例：（待完成）
2. 密码错误 401 链路用例：（待完成）
3. 空数组空态文案用例：（待完成）
4. 重试链路连续失败 2 次再成功的观察结论：（待完成）
