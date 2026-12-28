# triangle-demo（第 1 章验证工程）

对应书稿：xr-know-035《Angular 22 从入门到项目实践》**第 1 章「Angular 定位与核心思想」1.6 节**。
覆盖代码清单：**1-1（根组件 App）、1-2（根组件模板）、1-3（计数服务）、1-4（npm start 启动）**。
工程由 Angular CLI 22.2 标准模板裁剪而来，对应「组件-模板-服务」三角图的 3 个顶点：

| 三角顶点 | 文件 | 清单 |
| --- | --- | --- |
| 组件（状态与行为） | `src/app/app.ts` | 1-1 |
| 模板（声明式视图） | `src/app/app.html` | 1-2 |
| 服务（可复用逻辑） | `src/app/counter.service.ts` | 1-3 |
| 启动入口 | `src/main.ts` + `src/app/app.config.ts` | 正文提及、CLI 标准形态 |

## 演示步骤

```bash
npm install
npm start        # 清单 1-4
```

浏览器打开 `http://localhost:4200`：页面显示标题「组件-模板-服务三角」与「点击一次」按钮，每点击一次，「当前计数」加 1（插值边 + 事件边 + inject() 注入边的现场演示）。

## 实测回执（2026-12-28，Node v24.15.0 / npm 11.12.1）

| 命令 | 退出码 | 关键输出 |
| --- | --- | --- |
| `npm install` | 0 | up to date in 3s |
| `npx tsc --noEmit` | 0 | 无任何诊断输出 |
| `npx ng build` | 0 | Initial total 96.35 kB（production，远低于 budgets 500kB/1MB） |
| `npx ng serve --port 4321` + curl | — | index status=200，main.js status=200（dev server 探活） |

实装版本（`npm ls` 实查，声明范围为 version-lock 语义范围）：`@angular/core@22.3.4`、`typescript@6.0.3`、`@angular/cli@22.3.2`、`@angular/build@22.3.2`。package.json 声明 `^22.2.0` / `~6.0.2`，实装为语义范围内的最新解析，与 version-lock「实际锁定以 lockfile 为准」口径一致。

raw 回执（命令 + 完整 stdout + 退出码 + 时间戳）：书稿仓 `output/xr-know-035/chapters/_work/receipts-ch001/`（00-env / 01-npm-install / 02-tsc-noEmit / 03-ng-build / 06-serve-check）。

## 工程裁剪说明

CLI 生成后仅做三处裁剪，均在 lab 内：① `src/app/app.ts`、`app.html` 按清单 1-1/1-2 改写（移除 signal 标题与 RouterOutlet）；② 新增 `src/app/counter.service.ts`（清单 1-3）；③ 删除 `app.routes.ts`、`app.css`，`app.config.ts` 移除 `provideRouter`。其余为 CLI 标准形态。

## CSR 说明

本工程为纯客户端渲染：页面上标题与计数文本由浏览器执行 bundle 后渲染，curl/命令行只能探活 HTTP 200，最终页面文本请在浏览器人工核对。
