# angular-book-demo（第 3 章随书工程）

本书（xr-know-035，Angular 22）第 3 章的演示工程，由 `ng new` 生成后按第 3 章操作完成：生成 `pages/home` 组件与 `services/counter` 服务，并在 `src/app/app.routes.ts` 手写 1 条懒加载路由。样式沿用生成默认（CSS），未做任何改动。

## 与第 3 章代码清单对照

| 清单 | 内容 | 对应文件 |
| --- | --- | --- |
| 3-1 | 初始化命令 `npx @angular/cli@22 new angular-book-demo --style=css --routing` | 本工程整体 |
| 3-2 | 应用启动入口（逐行） | `src/main.ts` |
| 3-3 | 应用运行时启动配置（逐字段） | `src/app/app.config.ts` |
| 3-4 | angular.json 关键字段节选 | `angular.json` |
| 3-5 | 生成页面组件 | `src/app/pages/home/` |
| 3-6 | 生成服务 | `src/app/services/counter.ts` |
| 3-7 | 挂载懒加载路由 | `src/app/app.routes.ts` |
| 3-8 | 启动开发服务器 | 命令 `npx ng serve` |
| 3-9 | 生产构建 | 命令 `npx ng build` |

清单 3-4 为正文声明的节选转录（省略 `$schema`、`development` 配置等），完整文件以本工程 `angular.json` 实物为准。

## 演示步骤

```bash
npm install
npx ng serve
```

启动后浏览器打开 `http://localhost:4200/`（端口被占用时按 CLI 提示改用相邻端口）。

生产构建与产物核对：

```bash
npx ng build
```

产物落在 `dist/angular-book-demo/browser/`，构建输出同时给出 budgets 体积校验结果（initial 警告档 500kB、报错档 1MB；组件样式 4kB/8kB）。

## 版本口径

截至 Angular v22.x：CLI 口径 ^22.2.0（本工程由 CLI 22.3.2 生成，落在口径内），Node 24。版本敏感细节以书稿 version-lock 为准。
