# router-demo — 第 17 章三角色路由演示工程

对应《第 17 章 路由：standalone 路由、嵌套、守卫与 Resolver》。清单 17-13~17-16 四个
source= 围栏与本工程文件逐字一致（difflib 逐字 diff 4/4 全等，凭据 `_work/diff_fences_ch017.py`）。

## 版本口径

- @angular/* 22.3.4（^22.2.0 范围）、CLI 22.3.2、TS 6.0.3、vitest 4.1.12（^4.0.8 口径）、Node v24
- 手工装配工程口径（version-lock ②），与 lab/ch13/chart-lifecycle 同款脚手架（standalone + zoneless，依赖清单不含 zone.js）

## 复现步骤

```bash
npm install
npx ng build                                # 记录懒加载 chunk 文件名
npx ng test --no-watch --browsers=ChromiumHeadless   # 9 用例全过（EXIT=0）
npx ng serve --port 4217                    # 直达 URL 刷新实测
node _work/direct-url-check.cjs http://localhost:4217
```

## README 四件事（17.8 节约定）

### 1. 直达 URL 清单与刷新回退行为（dev server 实测，headless Chromium）

登录态存于 AuthService 内存信号，**每次刷新即复位**——深链直达的守卫拦截是实测主现象：

| 直达 URL | HTTP | 刷新后最终 URL | 渲染结果 |
| --- | --- | --- | --- |
| /login | 200 | /login | 登录页直接渲染 |
| /admin | 200 | /login?returnUrl=%2Fadmin | authGuard 重定向，登录页显示 returnUrl=/admin |
| /reviewer | 200 | /login?returnUrl=%2Freviewer | authGuard 重定向（reviewer 分支同构） |
| /user | 200 | /user | 公共路由直接渲染 |
| /admin/projects/42/tasks/7 | 200 | /login?returnUrl=/admin/projects/42/tasks/7 | admin 分支 authGuard 重定向 |

原始 JSONL：`_work/direct-url-results.jsonl`（2026-12-28 实测）。SPA 回退：5 条深链 dev server
均返回 200 + text/html（index.html 回退）。

已登录角色的页面渲染由 RouterTestingHarness 测试覆盖（真实 Chromium）：
admin 访问 /admin/projects/42/tasks/7 → TaskPage 参数绑定 projectId='42'/taskId='7'；
/admin/projects/42 → ProjectPage 预取数据就位（resolve 键 project）。

**实测发现（D17-1）**：index.html 必须含 `<base href="/">`——缺失时深链直达下样式与
应用模块按相对路径解析（/admin/projects/42/tasks/styles.css → 404/MIME 错误），页面空白。
ng new 标准脚手架自带该行，手装工程需显式补上。

**实测发现（D17-2）**：已登录 admin 访问 /admin 本身：导航 resolve、无报错，但
ADMIN_ROUTES 无 `path: ''` 条目，outlet 渲染为空白——17.2 页面地图称 /admin 为「管理台首页」，
按 17.8 清单组装的工程该地址无可渲染组件。17.9 练习 2 变体同一机制。

### 2. chunk 文件名与路由条目对照（ng build 生产构建实测）

| 路由条目 | 懒加载方式 | 实测 chunk 文件名 |
| --- | --- | --- |
| login | loadComponent | chunk-BFsIrABR.js (login-page, 885 B) |
| admin | loadChildren | chunk-Ckt_QrVE.js (admin-routes, 812 B) |
| admin/projects/:projectId | loadComponent | chunk-NiNb-LGb.js (project-page, 697 B) |
| admin/.../tasks/:taskId | loadComponent | chunk-TJ0ZCQtE.js (task-page, 557 B) |
| reviewer | loadComponent | chunk-BJZz51oR.js (reviewer-page, 352 B) |
| user | loadComponent | chunk-D_7mGpRJ.js (user-page, 629 B) |

Initial total 202.68 kB（main + styles）；f03 主张「每个懒加载单元各自成为独立 chunk」成立：
4 条懒加载路由条目展开为 6 个 chunk（admin 分支的子路由文件与两个子页组件各自独立成 chunk）。
chunk 文件名的 hash 段随内容变化，Names 列稳定。

### 3. npm test 结果

`npx ng test --no-watch --browsers=ChromiumHeadless` → **EXIT=0，3 文件 9 用例全过**
（vitest 4.1.12，真实 Chromium Headless Shell）：

- `router-demo.spec.ts`（6）：未登录 /admin → /login?returnUrl=%2Fadmin；user 角色 /admin →
  /user?denied=1；admin 访问嵌套参数地址 TaskPage 参数绑定；ProjectPage resolve 预取；
  reviewer 放行；** 兜底落 /user
- `resolver-failure.spec.ts`（1）：getById 抛错（stub 注入）→ 导航失败（rejects.toThrow），
  URL 与页面停留来源页 /user
- `guard-order.spec.ts`（2）：守卫先于组件构造（log=['guardA','guardB','ctor']）；canActivate
  按数组顺序执行、guardBlock 返回 false 时后续守卫与构造都不执行

测试口补充实测：**布尔 false = 导航取消**——navigateByUrl 正常 resolve（无激活组件，返回
null），不抛导航错误；与 Resolver 抛错（reject，导航错误路径）两种失败形态可区分。

### 4. 环境备注

- vitest browser 模式**首次运行**可能因 vite optimizer 冷启动（bundling dependencies）超过
  浏览器会话连接默认超时（60s）而报 "Failed to connect to the browser session"——复跑即过
  （optimizer 缓存后 setup <3s）；非工程缺陷，重试为正解
- 服务层 getById：mock 数据未收录的地址返回占位项目（不抛错）；「取不到即抛错」变体见
  17.9 练习 3；空串参数服务层校验报错（17.6 口径）
