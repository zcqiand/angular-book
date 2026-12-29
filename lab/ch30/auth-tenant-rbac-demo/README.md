# lab/ch30 auth-tenant-rbac-demo — 第 30 章实测记录

第 30 章正文引用的验证工程实物。工程主张以本 README 的实测记录为准；案例仓实码对照一律走冻结 tag，命令形如：

```bash
git -C D:/qiand-life/1-projects/xr-code-suite/output/lab-management-system-angular show v0.1.2-20261215:src/app/auth.guard.ts
```

- 案例仓（宿主仓）实际位置：`xr-code-suite/output/lab-management-system-angular`（冻结 tag `v0.1.2-20261215`）。本工程不复制 tag 代码，正文 7 个 tag 围栏为摘录，本工程只做对照实现。
- 正文 4 个 fn-ID（M00.F02.I01 / M01.F04.I01 / M01.F05.I04 / M02.F01.I01）均为 tag 实码属性，已逐一对 `git show` 核验在位（tenant-switcher 触发按钮 / sidebar-nav 容器 / app-shell 登出按钮 / contracts-list 行级）；本工程的合同列表行级 `data-fn="M02.F01.I01"` 为绑定补位坐标的对照复刻，其余 fn-ID 不在验证工程伪造。

## 1. 版本与依赖口径

| 项 | 版本 | 说明 |
| --- | --- | --- |
| Angular | ^22.3.0（zoneless 显式装配） | 与正文「截至 Angular v22.x」口径一致 |
| @tanstack/angular-query | 5.107.2（npm 别名 angular-query-experimental） | `provideTanStackQuery(new QueryClient())`；案例仓 tag 用 ^5.0.0-rc.5，其工厂形态 `provideTanStackQuery(() => new QueryClient())` 是 rc.5 的 API，5.107.2 收实例/InjectionToken——正文清单 30-3 为 tag 摘录，本工程按锁定版本形态装配 |
| TypeScript | ~6.0.2 | 沿用本书 lab 惯例配置 |
| 测试 | vitest 5 + jsdom（@angular/build:unit-test） | `npm test` |

## 2. 工程件与正文清单对照

| 工程件 | 正文清单 | 来源口径 |
| --- | --- | --- |
| src/app/login/login-page.ts | 清单 30-5 | 复刻（节选逐字在件，含 startSso 对照段） |
| src/app/core/auth-store.service.ts | 清单 30-6 / 30-10 | 复刻（两处节选逐字在件，login/setSession/clearSession 为工程补全） |
| src/app/core/interceptors.ts | 清单 30-7 | 复刻 |
| src/app/core/guards.ts | 清单 30-8 | 复刻（整件） |
| src/app/core/permission.directive.ts | 清单 30-13 | 复刻（整件，本书补齐项） |
| src/app/core/permission.directive.spec.ts | 清单 30-14 | 复刻（describe 块逐字在件，Host/import 为测试装配） |
| src/app/shell/sidebar-nav.ts | 清单 30-12 | 复刻（类体逐字在件，组件 decorator/模板为装配） |
| app.routes.ts / app.config.ts / select-tenant / app-shell / contracts-page / mock-backend.ts / walkthrough.spec.ts | 正文未摘录 | 工程需要件（装配见 MANIFEST 工程清单） |

围栏↔实物机验回执：`chapters/_work/scripts/verify_ch030_fences.py`，16 围栏全命中（7 tag 围栏对 `git show v0.1.2-20261215` 保序逐行 diff；9 lab/mermaid 围栏对本工程文件保序逐行命中；其中 30-4 缩进归一 8 行、30-11 缩进归一 9 行，见 W 申报 W4）。

## 3. 认证链路流程图（图 30-1 对照）

```mermaid
flowchart TB
    login["登录页 /login（账号密码，mock 后端应答）"] -- "登录成功（身份平台预选 acme），按 from 回跳" --> shell["AppShell：动态菜单 + 租户切换 + 登出"]
    login -- "未认证 → /login?from=原地址" --> login
    select["选租户页 /select-tenant（tenantGuard 导回目标）"] --> shell
    shell -- "切换租户 → 换发 token → 清缓存 + menusVersion++ 重拉菜单" --> shell
    shell -- "401 → 清会话回 /login" --> login
```

## 4. 三层权限对照（正文表 30-1 对读）

| 层级 | 本工程载体 | 判定时机 | 实测表现 |
| --- | --- | --- | --- |
| 路由级 | 壳层 `canActivate: [authGuard, tenantGuard]`（清单 30-8） | 导航生效前 | 未登录导 `/login?from=...`；无租户导 `/select-tenant` |
| 菜单级 | `SidebarNav.visibleMenus` computed 过滤（清单 30-12） | 菜单渲染期 | beta-lab 无 `audit:read`，审计日志不渲染 |
| 按钮级 | `*canPermission="'contract:delete'"`（清单 30-13，本书补齐项） | 模板渲染与权限变化时 | beta-lab 租户下删除按钮连同事件处理器移出 DOM（断言 button 数 2→0） |

## 5. 本书补齐项（正文 30.2/30.5/30.6/30.8 交底口径的对照实现）

1. 账号密码登录入口（tag 登录页为 SSO orchestrator，旧密码入口已废弃）；
2. tenantGuard 导独立选租户页 `/select-tenant`（tag 选租户由身份平台预选，无此页）；
3. 按钮级权限指令 `CanPermissionDirective`（tag 无实码）；
4. 不清整页的租户切换（tag 默认 `window.location.reload()` 整页刷新，本工程收窄为清查询缓存 + `menusVersion` 自增重拉菜单）；
5. 模拟后端 `mock-backend.ts`（教学用，顶替拦截器链末端的真实后端位，模拟 `/api/auth/login`、`/api/auth/menus`、`/api/auth/switch-tenant`、`/api/contracts` 四端点契约；**非身份源本身**——SSO 跳转目标由后端提供，本工程不实现身份源，`startSso()` 只构造授权码参数形态对照清单 30-4）。

## 6. 实测命令与原始输出

```bash
npm install                      # exit 0，包清单见 package.json / package-lock.json
npm run build                    # Initial total 315.77 kB；Application bundle generation complete
npm test                         # Test Files  2 passed (2)；Tests  7 passed (7)
```

测试明细（7 条，2 个 spec 文件）：

- permission.directive.spec.ts：`admin 角色可见删除按钮` / `audit 角色不可见删除按钮` —— 清单 30-14 两断言原样通过；
- walkthrough.spec.ts（真实路由 + 真实守卫 + 真实拦截器链 + mock 后端，5 条对应走查 4 步与 401 分支）：
  1. `未登录访问 /contracts 被 authGuard 导 /login?from=%2Fcontracts`；
  2. `登录后按 from 回原地址，/contracts 放行且行级 data-fn 渲染`；
  3. `切换租户后菜单重算（2 条→1 条）且按钮级权限收紧、404 租户就地提示`；
  4. `登出后会话存储无残留，再访 /contracts 拦回登录页`；
  5. `401 分支：token 失效请求触发清会话并导回 /login`。

## 7. 实测核对清单（正文工程主张逐条归属）

| # | 主张（正文位置） | 实测载体与结果 |
| --- | --- | --- |
| 1 | 登录后访问 /contracts 守卫放行、页面行级 data-fn="M02.F01.I01" 渲染（30.9 第 1 步） | walkthrough 第 2 条：`router.url==="/contracts"`，`tr[data-fn="M02.F01.I01"]` 计 2 行，删除按钮 2 个（acme 含 contract:delete） |
| 2 | 未登录直输 /contracts 导 /login?from=%2Fcontracts、登录后回原地址（30.9 第 2 步） | walkthrough 第 1 条命中 URL 串；第 2 条 `from==="/contracts"`（经路由快照读取，见第 9 节口径注）且回跳落位 /contracts |
| 3 | 切租户后菜单条目按新权限重渲染（30.6 末句 + 30.9 第 3 步） | walkthrough 第 3 条：菜单 acme=`[合同管理, 审计日志]` → beta-lab=`[合同管理]`；删除按钮 2→0；ghost-tenant 404 就地提示「该租户不存在或你不是其成员」 |
| 4 | 登出后 /contracts 拦回登录页、会话存储无残留（30.9 第 4 步） | walkthrough 第 4 条：`sessionStorage` 无 `auth-tenant-rbac.session` 键，再访 /contracts 导 `/login?from=%2Fcontracts` |
| 5 | canPermission 指令 admin/audit 两断言通过（30.8） | permission.directive.spec 2 条全绿（button 数 1 / 0） |
| 6 | 401 分支清会话导回 /login（30.4 / 30.9） | walkthrough 第 5 条：坏 token 请求 /api/contracts → `isAuthenticated()` 翻 false、`router.url==="/login"`、会话存储清空 |
| 7 | tag 侧（SSO 全流程、身份平台对接、switch-tenant 真后端）不在实测范围（30.3 交底） | 本工程不实现身份源；`startSso()` 仅构造参数形态，SSO 全流程以 tag 实码与后端口径为准 |

## 8. 切租户前后菜单条目对照（30.9 第 3 步走查附件）

| | acme（登录预选） | beta-lab（切换后） |
| --- | --- | --- |
| 会话 permissions | contract:read, contract:delete, audit:read | contract:read |
| /api/auth/menus 返回 | 合同管理、审计日志 | 合同管理、审计日志（同一目录） |
| 客户端过滤后渲染 | 合同管理、审计日志（2 条） | 合同管理（1 条，audit:read 无 → 过滤） |
| 合同行删除按钮 | 2 个（contract:delete 命中） | 0 个（canPermission 清视图容器） |

两层各司其职：mock 对两租户返回同一菜单目录，租户差异走 permissions；服务端按租户裁剪的差异形态由真实后端口径决定，本工程对照的是清单 30-12 的客户端过滤层。

## 9. 走查口径注（如实交底）

- **from 参数读取**：jsdom 下 `window.location.search` 不随路由 pushState 同步更新（真实浏览器一致），测试经路由快照 `queryParamMap` 读取 from——与登录页地址栏读取的是同一参数（清单 30-5 的 `new URLSearchParams(window.location.search)` 逻辑在真实浏览器中生效）。
- **mock 凭据**：任意非空账号密码放行（无身份源）；用户名 `ghost` 模拟凭据错误 → 401。注意该 401 同样触发清单 30-7 的清会话导回——登录失败分支被导回 /login 时 from 参数会被清掉，这正是 unauthorizedInterceptor 对所有 401 生效的语义。
- **拦截器顺序**：mock 后端必须注册在链末端（顶替真实后端位）。首测按首位装配时，请求未过 authInterceptor 即被 mock 短路，Bearer 头缺失导致 menus 全 401——修正为 `[authInterceptor, unauthorizedInterceptor, mockBackendInterceptor]`。tag 链首位的 apiBaseUrlInterceptor 只做 URL 前缀，故可在首位；本工程同源无 baseUrl 需求。
- **测试覆盖口径**：无浏览器手工走查环境，四步走查以 TestBed 集成测试驱动真实 Router/守卫/拦截器链完成，每步一条 it；`npm start`（ng serve）可手工复核同一链路。

## 10. 练习记录区（正文 30.11 完成后各记 1 行）

（待读者完成后填写）
