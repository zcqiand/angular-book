# lab/ch34/saas-tenant-rbac-map — 多租户与 RBAC 复刻验证工程

xr-know-035《Angular 22 从入门到项目实践》第 34 章验证工程。复刻 tag 案例仓
（saas-identity-platform-angular，冻结 tag `v0.1.4-20261215`，rev `a900038b`）的
租户切换缓存隔离机制：清单 34-10（TenantSwitchMinService）与清单 34-11（两条测试）
为正文围栏逐字件；图 34-1 三层图源文件同放本工程根（`figure-34-1.mmd`）。

本工程为纯前端复刻工程（静态数据档替代真后端），**不连任何数据库**：
本机 PG 127.0.0.1:54321 未使用；共享 PG（100.79.128.25 承载 lab_prod/saas_prod）零访问零新建；
不联调 saas 后端（tag 未内嵌身份提供方，第 34 章 34.5 节已交底），故无 Docker 需求。

## 1. 运行环境（盘上实测口径）

| 项 | 实测值 |
| --- | --- |
| Node | v24.15.0（npm 11.12.1） |
| @angular/core / common | 22.3.4（package.json 记 `^22.3.0`，沿 lab/ch16、ch31、ch32、ch33 判例） |
| @angular/build / cli | 22.3.2 |
| @tanstack/angular-query | **5.109.0**（package.json 记 `^5.0.0`；tag 案例仓记 `^5.0.0-rc.5`，复刻工程装稳定版，见 `_WORK-W申报.md` W4） |
| vitest | 5.1.2（`@angular/build:unit-test` builder 内嵌；显式 devDependency `^5.0.0`） |
| TypeScript | 6.0.3（`~6.0.2`） |
| zone.js | 未安装（zoneless 运行时，沿 ch16/ch31/ch32/ch33 惯例） |

## 2. 实测五项（writer 实测清单逐项，输出原文登记）

### 2.1 清单 34-11 两条测试（实测项 1）

**命令口径探针**：清单原文命令形态为「vitest 裸跑本规格文件」。先探针原文命令：

```
$ npx vitest run src/app/tenant-switch-min.spec.ts
 RUN  v5.1.2 D:/.../lab/ch34/saas-tenant-rbac-map

 ❯ src/app/tenant-switch-min.spec.ts (0 test)

⎯⎯⎯⎯⎯⎯⎯ Failed Suites 1 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  src/app/tenant-switch-min.spec.ts [ src/app/tenant-switch-min.spec.ts ]
ReferenceError: describe is not defined
 ❯ src/app/tenant-switch-min.spec.ts:5:1
      5| describe("TenantSwitchMinService", () => {

 Test Files  1 failed (1)
      Tests  no tests
   Start at  13:23:47
   Duration  526ms (worker 95%, environment 5%)
```
（完整输出：`_work/vitest_canonical_probe.log`；exit code 1——vitest 裸跑默认不开 globals，
规格文件按围栏逐字件使用裸 `describe/it/expect/vi`，无 vitest 导入，故裸跑不可执行。）

**实测等价命令**（沿 lab/ch31 W2、ch32/ch33 同体例判例：TestBed 规格走 unit-test builder，
builder 内嵌同一 vitest 5.1.2，同样只跑本规格文件）：

```
$ npx ng test --no-watch --include=src/app/tenant-switch-min.spec.ts
❯ Building...
✔ Building...
Application bundle generation complete. [1.501 seconds] - 2026-12-29T05:23:54.407Z

 RUN  v5.1.2 D:/.../lab/ch34/saas-tenant-rbac-map

 Test Files  1 passed (1)
      Tests  2 passed (2)
   Start at  13:23:54
   Duration  1.46s (environment 55%, setup 21%, tests 15%, transform 5%, import 3%, worker 1%)
```
（完整输出：`_work/vitest_ngtest_tenant-switch-min.log`；exit code 0。**2/2 全过**：
「切换租户后租户级查询键随当前租户变化」「授权保存后按精确键失效重取」。）

### 2.2 tsc --noEmit（实测项 2）

```
$ npx tsc -p tsconfig.app.json --noEmit
（无输出）
```
（exit code 0；完整记录：`_work/tsc_noemit.log`。）

过程注记：首跑 EXIT 2，报错在本工程装配件 `src/app/app.config.ts(8,74) TS2345`——
`provideTanStackQuery(new QueryClient())` 传实例不合法，该 API 只收工厂形态
（`@tanstack/angular-query` 5.109.0 参数类型为 `() => QueryClient`）。改工厂形态后 EXIT 0。
此报错**反向实锤正文 34.3 的口径**：「TanStack Query 只收工厂形态（第 19 章纪律）」，
清单 34-2 内 `provideTanStackQuery(() => new QueryClient())` 与 API 实测一致，正文零失实。

### 2.3 fence ↔ lab 逐字 diff（实测项 3，含注释）

对账工具：`_work/p220_recheck.py`（确定性脚本，沿 lab/ch32 同形态改造；输出
`_work/p220_recheck.log`）。对账对象：`chapters/_work/frags-ch034/_preview_ch034.md`
（chapter-034.md 编排层拼装件尚未产出，preview 由 11 个 frag 按段序拼装，见 `_WORK-W申报.md` W5）。
结果（exit code 0）：

- **清单 34-10 → src/app/tenant-switch-min.ts：50 行逐字命中，0 差异（含注释）。**
- **清单 34-11 → src/app/tenant-switch-min.spec.ts：39 行逐字命中，0 差异（含注释）。**
- 图 34-1 mermaid fence → `figure-34-1.mmd`：21 行逐字一致。
- tag 摘录侧清单 34-1～34-9：9/9 每行逐字命中、顺序保留（有序逐字子序列门，
  「节选」围栏允许静默跳行——ch031/ch032 同形态判例，跳段数见 log；零改写零删除行）。

首版脚本对 tag 侧按「连续子序列」门跑出 6 处 mismatch，经逐行 diff 诊断（
`_work/tag_excerpt_subsequence.log`）确认为围栏侧静默跳行（跳过的行全部是 tag 文件头部
注释/import 等未被摘录的行），**零改写、零删除、零乱序**；对照 ch031/ch032 存量 25 条
tag 摘录围栏（`_work/prior_chapters_excerpt_form.log`）同属静默跳行形态，故 tag 侧门改用
有序子序列口径、lab 侧维持全文逐字硬门后复跑 12/12 全过。首版 6 mismatch 记录在
`_WORK-W申报.md` W2。

### 2.4 实码行为核验两处（实测项 4，tag 侧 git grep 复核）

取证基线：

```
$ git -C <saas案例仓> rev-parse v0.1.4-20261215
a900038bdaad88f25d2c136d8a4f1a86a0a8c3c8
```

**核验一：tag 切换器无 invalidateQueries 调用**（对应正文 34.4 交底「切换器没有调失效逻辑，
隔离由键结构保证」）：

```
$ git grep -n "invalidateQueries" v0.1.4-20261215 -- src/app/app-shell/tenant-switcher.ts
（无输出，exit code 1 = 零命中）
```

旁证（全 tag src 范围 `invalidateQueries` 命中 10 个文件，均在页面层作变更后精确键失效，
`app-shell/` 下零命中；切换器内 `invalidateQueries|refetchQueries|resetQueries` 计数=0）。
与 34.9 复刻层交底一致：复刻层把两种机制分开验证，切换时显式按前缀失效是**复刻层写法**
（沿第 19 章键纪律），非实码行为。

**核验二：nav-items 静态无角色过滤**（对应正文 34.6 交底「侧边栏菜单不是按角色过滤的动态清单」）：

```
$ git show v0.1.4-20261215:src/app/nav-items.ts
（全文见 tag；buildNavItems(tenantForNav: string) 静态返回 7 个菜单项，
  分用户管理/租户管理/应用管理三组，fnId 为权限点常量）
```

负向 grep（`grep -n "role\|permission\|filter"` 对该文件）仅命中 4 行：注释行
（「M00.F04 角色权限挂角色下钻路由，非 nav 直达页」）、路由路径串
`` `/tenants/${tenantForNav}/roles` ``、面包屑段名推导的两处 `filter`（数组工具，非角色过滤）
——无任何按角色/权限增删菜单项的分支。调用面旁证：

```
$ git grep -n "buildNavItems" v0.1.4-20261215 -- src/app
...app-shell.ts:49:    return [...buildNavItems(tenantForNav)];   ← 壳层唯一消费点，仅传租户参数
```

### 2.5 两条链路记录（实测项 5，tag 侧代码链路逐环取证）

本工程为纯前端复刻工程且 tag 未内嵌身份提供方（34.5 节交底），两条链路无法真跑后端，
按代码链路逐环取证登记（命令与输出原文如下；正文口径与取证一致）。

**链路一：登出回 /login**（M01.F04.I06 登出链路）：

```
$ git grep -n "logout.emit\|onLogout\|navigate(\[\"/login\"\])" v0.1.4-20261215 -- src/app/app-shell/user-menu.ts src/app/app-shell/app-shell.ts
v0.1.4-20261215:src/app/app-shell/user-menu.ts:42:        (click)="logout.emit()"
v0.1.4-20261215:src/app/app-shell/app-shell.ts:88:  async onLogout(): Promise<void> {
v0.1.4-20261215:src/app/app-shell/app-shell.ts:90:    await this.router.navigate(["/login"]);
```

链路逐环：①user-menu 菜单项 `data-fn="M01.F04.I06"` 点击 `logout.emit()`（清单 34-7 摘录段）；
②壳层 `onLogout()` 先 `await this.tenantStore.logout()`（tenant-store.service.ts L108：
调 `/auth/logout` best-effort + 清 localStorage + 重置 state）；③`await this.router.navigate(["/login"])`。
会话清理与跳转同一函数完成，与正文「登出动作由壳层接线……再跳回 /login」一致。

**链路二：租户切换跳成员页**：

```
$ git grep -n "meSwitchTenant\|setTenant\|navigate(\[\"/tenants\"" v0.1.4-20261215 -- src/app/app-shell/tenant-switcher.ts
v0.1.4-20261215:src/app/app-shell/tenant-switcher.ts:140:        this.meService.meSwitchTenant(tenantId, { clientId: "" }),
v0.1.4-20261215:src/app/app-shell/tenant-switcher.ts:142:      this.tenantStore.setTenant(tenantId, null, res.accessToken);
v0.1.4-20261215:src/app/app-shell/tenant-switcher.ts:143:      await this.router.navigate(["/tenants", tenantId, "members"]);
```

链路逐环：①onSwitch 防重入后 POST /me/tenants/:id/switch（meSwitchTenant）；②新租户令牌
`setTenant(tenantId, null, res.accessToken)` 落会话；③跳目标租户成员页
`/tenants/:tenantId/members`（路由表清单 34-1 对应 `tenants/:tenantId/members`）。
与正文 34.4「换令牌落会话后跳目标租户成员页」一致。

## 3. 工程结构

```
saas-tenant-rbac-map/
├── figure-34-1.mmd            # 图 34-1 三层图源文件（与正文 mermaid fence 21 行逐字一致）
├── src/app/
│   ├── tenant-switch-min.ts      # 清单 34-10 逐字件：TenantSwitchMinService（前缀失效+精确键失效两机制并存）
│   ├── tenant-switch-min.spec.ts # 清单 34-11 逐字件：两条用例
│   ├── app.ts                    # 装配页：给 ng build 一个真实消费方（静态数据档，无后端）
│   └── app.config.ts             # zoneless + provideTanStackQuery（工厂形态，见 2.2 过程注记）
├── README.md                  # 本文件
├── _WORK-W申报.md             # 偏离申报（正式件，沿 ch31/ch32/ch33 体例）
└── _work/                     # 过程件（不入库）
    ├── p220_recheck.py / p220_recheck.log
    ├── vitest_canonical_probe.log / vitest_ngtest_tenant-switch-min.log
    ├── tsc_noemit.log / build.log / npm-install.log
    ├── tag_excerpt_subsequence.log / prior_chapters_excerpt_form.log / ch33_subseq_false_nature.log
```

## 4. 复现命令

```
npm install
npx ng test --no-watch --include=src/app/tenant-switch-min.spec.ts   # 2 用例（清单 34-11 等价实测命令）
npx tsc -p tsconfig.app.json --noEmit                               # exit 0
npm run build                                                        # Initial total 147.14 kB，exit 0
```
