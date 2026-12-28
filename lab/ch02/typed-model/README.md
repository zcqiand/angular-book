# typed-model（第 2 章验证工程）

对应书稿：xr-know-035《Angular 22 从入门到项目实践》**第 2 章「TypeScript 前置补课」2.7 节**。
覆盖代码清单：**2-5（Department 接口）、2-6（Employee 接口，department 可空）、2-7（PageResult 泛型接口）、2-8（带类型的组件数据模型草稿）、2-9（@if 保护可空字段的模板）、2-10（编译验证命令）**。

| 内容 | 文件 | 清单 |
| --- | --- | --- |
| 部门接口 | `src/app/models/department.ts` | 2-5 |
| 员工接口（可空字段） | `src/app/models/employee.ts` | 2-6 |
| 分页泛型接口 | `src/app/models/page-result.ts` | 2-7 |
| 组件数据模型草稿 | `src/app/employee-card.ts` | 2-8 |
| 组件模板（@if 保护） | `src/app/employee-card.html` | 2-9 |
| 编译验证 | 本 README 下方命令 | 2-10 |
| 启动入口 | `src/main.ts`（bootstrapApplication 引导 EmployeeCard）+ `src/app/app.config.ts` | CLI 标准形态 |

## 验证步骤

```bash
npm install
npx tsc --noEmit   # 清单 2-10 第 1 条
npx ng build       # 清单 2-10 第 2 条
npm start          # 可选：浏览器打开 http://localhost:4200
```

页面预期渲染三行：`陈晓`、`部门：未分配`（department 为 null，走 @else 分支）、`共 1 条记录`。

## 实测回执（2026-12-28，Node v24.15.0 / npm 11.12.1）

| 命令 | 退出码 | 关键输出 |
| --- | --- | --- |
| `npm install` | 0 | up to date in 2s |
| `npx tsc --noEmit` | 0 | 无任何诊断输出 |
| `npx ng build` | 0 | Initial total 97.97 kB，无 budgets 警告（阈值 500kB 警告 / 1MB 错误、anyComponentStyle 4kB / 8kB，实测远低于阈值） |
| `npx ng serve --port 4322` + curl | — | index status=200，main.js status=200（dev server 探活） |

实装版本（`npm ls` 实查）：`@angular/core@22.3.4`、`typescript@6.0.3`、`@angular/cli@22.3.2`、`@angular/build@22.3.2`。显式 `standalone: true`（清单 2-8 原文）在 v22.3.4 编译器下被正常接受，无报错无警告。

## 版本敏感实验：strict 模式拦截空值绑定（第 2 章导语口径）

临时把 `employee-card.html` 改为对 `employee.department.name` 的未收窄直接访问（删除 @if/@else 保护），实测结果：

- `npx tsc --noEmit`：EXIT=0（TypeScript 编译器不检查 Angular 模板，此为诚实口径——模板侧拦截由 ng build 的 Angular 编译器完成）；
- `npx ng build`：EXIT=1，编译期报错原文：

```text
X [ERROR] TS2531: Object is possibly 'null'. [plugin angular-compiler]

    src/app/employee-card.html:2:29:
      2 │ <p>部门：{{ employee.depar)tment.name }}</p>
        ╵                        ~~~~

  Error occurs in the template of component EmployeeCard.
```

随后把 `employee-card.html` 还原为清单 2-9 原文，复跑 `npx ng build` EXIT=0 回绿。完整原文见 raw 回执 `04-null-binding-experiment.txt` / `05-restore-rerun.txt`（还原比对备份 `employee-card.html.bak` 与清单 2-9 逐字节一致）。

raw 回执（命令 + 完整 stdout + 退出码 + 时间戳）：书稿仓 `output/xr-know-035/chapters/_work/receipts-ch002/`（00-env / 01-npm-install / 02-tsc-noEmit / 03-ng-build / 04-null-binding-experiment / 05-restore-rerun / 06-serve-check）。

## 工程裁剪说明

CLI 生成后仅做三处裁剪，均在 lab 内：① 删除样板组件 `app.ts`/`app.html`/`app.css`/`app.routes.ts`，落清单 2-5..2-9 五件；② `src/main.ts` 改为引导 `EmployeeCard`，`index.html` 标签换成 `<app-employee-card>`；③ `app.config.ts` 移除 `provideRouter`。其余（angular.json budgets、tsconfig 严格选项组）为 CLI 标准形态。

## CSR 说明

本工程为纯客户端渲染：页面上三行文本由浏览器执行 bundle 后渲染，curl/命令行只能探活 HTTP 200，最终页面文本请在浏览器人工核对。
