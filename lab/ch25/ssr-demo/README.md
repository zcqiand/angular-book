# ssr-demo —— 第 25 章 SSR/SSG 与 Hydration 实测工程

本章工程的实测记录。复现步骤与命令按正文清单编号给出，实测输出取自 2026-12-28 的宿主机运行。

## 版本台账

| 项 | 实装版本 |
| --- | --- |
| node | v24.15.0 |
| npm | 11.12.1 |
| @angular/core / @angular/platform-server | 22.3.4 |
| @angular/ssr / @angular/cli / @angular/build | 22.3.2 |
| typescript | 6.0.3 |
| express | 5.x（脚手架自带，服务端 HTTP 承接） |

工程由 `@angular/cli@22.3.2` 以 `ng new ssr-demo --ssr --defaults --skip-git` 生成，zoneless 默认口径（与第 12 章一致），hydration 由 `provideClientHydration(withEventReplay())` 接入。

## 复现步骤

1. 创建带 SSR 的工程（清单 25-4）：

   ```bash
   ng new ssr-demo --ssr
   ```

2. 构建并请求静态托管的首屏（清单 25-1）。CSR 首屏取自未接入 SSR 的构建形态（对应第 24 章 CSR 工程的产物形态，`browser/index.html` 为空壳）：

   ```bash
   ng build
   npx http-server dist/ssr-demo/browser -p 8080
   curl http://localhost:8080/ > first-screen/csr-home.html
   ```

   实测输出：`HTTP=200 time_total=0.216s size=434B`。产物原文见 `first-screen/csr-home.html`。

3. 启动 SSR 服务并请求根路由（清单 25-9）：

   ```bash
   npm run serve:ssr
   curl http://localhost:4000/ > first-screen/ssr-home.html
   ```

   实测输出：`HTTP=200 time=0.0767s size=937B`（首次请求），第二次请求 `time=0.0025s`。服务端日志：

   ```text
   > node dist/ssr-demo/server/server.mjs
   Node Express server listening on http://localhost:4000
   ```

   返回 HTML 可逐字找到「今日已录入样本 128 份」（`signal(128)` 的取值随正文写进首屏），产物原文见 `first-screen/ssr-home.html`。端口 4000 来自 `src/server.ts` 的默认监听（可用 `PORT` 环境变量覆盖）。

4. 按静态预渲染配置构建（清单 25-11）：

   ```bash
   ng build --configuration static
   ```

   实测输出：`Prerendered 1 static route`，构建退出码 0；`browser/index.html` 已包含渲染完成的正文（`<h1>试验数据一览</h1>` 与样本行都在），不再是第 2 步的空壳。

## 实测记录

1. **CSR 空壳**：未接入 SSR 的 `ng build` 产物 `browser/index.html` 的 body 为 `<app-root></app-root>` 空容器，正文只存在于 `main-*.js`（实测原文已存 `first-screen/csr-home.html`）。
2. **SSR 首屏**：`npm run serve:ssr` 后请求 `http://localhost:4000/`，返回的 HTML 的 `app-root` 内已含 `试验数据一览` 标题与 `今日已录入样本 128 份` 一行（实测原文已存 `first-screen/ssr-home.html`）。
3. **静态预渲染**：`ng build --configuration static` 后 `browser/index.html` 直接包含正文，可用第 24 章的静态服务方式托管。
4. **hydration 失配（时钟组件）**：把时钟组件改回清单 25-13 的写法（`signal(Date.now())`）后，服务端 HTML 写入构建/请求时刻的时间戳（实测 `1798476107407`），浏览器接管后文本更新为新值（实测 `1798476130103`）。**注意：在这组版本（Angular 22.3）上控制台没有出现失配警告**—— hydration 报告成功（`Angular hydrated 2 component(s) and 11 node(s)`），文本差异由变更检测静默改写。失配警告在本章两个版本的 Angular 上只在节点结构对不上时出现（例如节点缺失），纯文本取值差异不再触发；练习 3 的「复现失配警告」以这一实测口径为准。清单 25-13 的形态如下：

   ```ts
   import { Component, signal } from '@angular/core';

   @Component({
     selector: 'app-clock',
     template: '<p>页面生成时间戳：{{ now() }}</p>',
   })
   export class Clock {
     readonly now = signal(Date.now());
   }
   ```

5. **afterNextRender 修复**：换成清单 25-14 的写法后，服务端输出占位文本 `页面生成时间戳：--`，浏览器端渲染完成后写入真实时间戳（实测 `1798476422117`），两端不再冲突，控制台无任何警告。
6. **window 报错**：把问候组件换成清单 25-15 的写法（字段初始化直读 `window`）后，服务端渲染抛出：

   ```text
   ERROR ReferenceError: window is not defined
       at _Greeting.<instance_members_initializer> (.../src/app/greeting.ts:8:27)
       at new _Greeting (.../src/app/greeting.ts:7:7)
       ...
   ```

   同一份代码构建时（根路由默认预渲染）与逐请求渲染的调试服务（`ng serve`）下都会失败：构建报 `An error occurred while prerendering route '/'`，调试服务返回 HTTP 500（页面体即上面的栈原文）。清单 25-15 的形态如下：

   ```ts
   import { Component } from '@angular/core';

   @Component({
     selector: 'app-greeting',
     template: '<p>视口宽度：{{ width }}px</p>',
   })
   export class Greeting {
     readonly width = window.innerWidth;
   }
   ```

7. **isPlatformBrowser 修复**：换成清单 25-16 的写法后，服务端渲染命中另一分支输出 `视口宽度：0px`，浏览器端输出真实视口宽度（实测 `764px`），服务端报错消失，hydration 正常（`Angular hydrated 3 component(s) and 15 node(s)`）。
8. **HttpClient 服务端等待**：本工程页面使用常量数据，未实测该行为；口径以 angular.dev SSR 指南为准（服务端在渲染前等待请求完成，把数据写入首屏 HTML）。

## 与正文叙述的两处口径差异（以实测为准）

1. **根路由默认预渲染**：Angular 22.3 上，未写 server routes 配置时，SSR 工程的可提取路由默认按预渲染处理。因此接入 SSR 后的 `ng build` 产物里，`/` 的 `index.html` 已是渲染完成的正文（`ng-server-context="ssg"`），CSR 空壳保留在同目录 `index.csr.html` 作为回退页；`npm run serve:ssr` 对 `/` 的响应也直接来自这份构建期产物。正文 25.2 的 CSR 空壳按「未接入 SSR 的构建形态」取得（见复现步骤 2）；25.4 的「每次请求都渲染一遍」在默认配置下对预渲染路由不成立，逐请求渲染可用 `ng serve` 调试服务观察，或把路由的 renderMode 配置为 Server（截至 Angular v22.x，写法以 angular.dev SSR 指南为准）。
2. **服务端主机校验**：脚手架生成的 `security.allowedHosts` 是空数组，在 22.3 上空数组表示「全部拒绝」，`npm run serve:ssr` 对任何请求都返回 400（`URL with hostname "localhost" is not allowed.`）。工程已显式登记 `localhost` 与 `127.0.0.1` 后恢复正常。

## 工程与正文清单的适配说明

- `src/app/app.ts`：清单 25-7 缺 `RouterOutlet` 的 import（编译报错），工程补一行 `import { RouterOutlet } from '@angular/router';`；时钟与问候组件加入页面后，`imports` 演进为 `[RouterOutlet, Clock, Greeting]`。
- `src/app/clock.ts`：清单 25-14 的 `signal('--')` 会被推断为字符串信号，`set(Date.now())` 编译报错 TS2345；工程在声明处拓宽为 `signal<number | string>('--')`。
- `src/app/app.config.ts`：`provideClientHydration` 与 `withEventReplay` 在 22.3 从 `@angular/platform-browser` 导入（`@angular/ssr` 不再导出这两项）；`withEventReplay()` 按清单 25-12 接入。
- `src/app/app.config.server.ts`：与清单 25-5 一致（`provideServerRendering()` 无参形态可用）。
- `angular.json`：build 目标含清单 25-6 的 `server` 与 `outputMode` 两键；`configurations.static` 按清单 25-10 登记 `outputMode: "static"`。
- `package.json`：脚本名按清单 25-9 记为 `serve:ssr`（脚手架生成的带工程后缀名已改名）。
- 首屏两份 HTML（`first-screen/*.html`）为响应原文：SSR 产物带框架标记属性（`ngh`、`ng-server-context`、`ng-state` 数据块等），正文清单 25-3 为去掉这些标记的教学节选。
- 练习记录（空置待读者）：见正文 25.9，每条完成后各记 1 行。
