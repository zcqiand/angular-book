# lab/ch35/fullstack-deploy-check — ch35 全栈部署核对验证工程

xr-know-035《Angular 书》第 35 章（全书末章）实测工程。本章 11 条围栏**全部为 saas 仓冻结 tag 逐字摘录、无复刻代码围栏**，本工程只承载读数与部署核对记录（MANIFEST 实测臂作业卡口径）。偏离项全部申报于工程根 `_WORK-W申报.md`，正文与 frag 零写操作。

- 取材仓：`xr-code-suite/output/saas-identity-platform-angular` @ 冻结 tag **v0.1.4-20261215**（rev `a900038b`）
- 构建口径：tag 状态实测——主仓工作树领先 tag 10 个 commit（src 891+/133-），为保冻结口径用 `git worktree add _work/ch35-tag-worktree v0.1.4-20261215`（saas 仓 `_work/` 本就 gitignore，零污染主工作树；node_modules 以 junction 挂接，tag 与 HEAD 的 package.json/package-lock 零 diff，实核）。
- 联调库：本机 PG `127.0.0.1:54321/saas_ch35_verify`（embedded-postgres，库名带 `_ch35_verify` 后缀隔离，共享 PG 零触碰）。

## 1. 运行环境（盘上实测口径）

| 项 | 实测值 |
| --- | --- |
| Node | v24.15.0（npm 11.12.1） |
| @angular/build / cli | 22.2.5（package.json 记 `^22.2.0`，与 version-lock 口径一致） |
| TypeScript | 6.0.3 |
| orval | 7.21.0 |
| 本机 PG | 127.0.0.1:54321（embedded-postgres postgres/postgres） |
| 联调后端 | saas-identity-platform-nextjs dev（drizzle 0.36.x + node-pg-migrate 链） |

## 2. 实测六项清单（MANIFEST 实测臂作业卡）

| # | 实测项 | 结果 |
| --- | --- | --- |
| 1 | 清单 35-1…35-9、35-11 与 tag 逐字 diff（含注释）零差异 | **9/10 逐字命中，35-11 mismatch=1（W2）**：两段各自逐字命中 tag（seg0=getApiBaseUrl 8 行、seg1=LOGIN_CLIENT_ID 注释块 8 行），但 tag 侧两段之间跳过 5 行（空行 + `getApiMode` 4 行）且围栏内无省略行标注 → 非连续逐字。35-1…35-9 共 9 条 115 行全部逐字命中（含注释），0 mismatch。见第 5 节与 `_work/p220_excerpt_diagnosis.txt` |
| 2 | `npx tsc -p tsconfig.app.json --noEmit` → 0；`npx ng build` → 0，记 browser 清单与字节数 | **双双 EXIT 0**（tag worktree 实测）；browser 17 文件，Initial total 920.52 kB，见 4.1/4.2 |
| 3 | 联调：saas-nextjs dev + 本机 PG 迁移种子，登录页→/tenants→租户成员→租户应用→admin/users 逐页走查 | **已跑通（:5102，W1——:5101 被既有 dev 实例占用）**：6 页全 200 + 库身份探针 ALL PASS（服务连接实证落在 saas_ch35_verify），见 4.4/4.5 |
| 4 | `npx orval --config orval.config.ts` 记生成输出与 endpoints 结构 | **EXIT 0**，tags-split 产 12 个 tag 目录 + model，见 4.3 |
| 5 | `npx http-server dist/…/browser -p 8080` 首页与带哈希资源；深层路由只记状态码 | 首页 200、main/styles 带哈希资源 200；深层路由 4 条全 **404**（静态服务器无 SPA 回退，属预期，nginx try_files 不实测），见 4.4 |
| 6 | Dockerfile 与 nginx.conf 静态核对对照表 35-2 | **全部对上**：try_files SPA 回退 / 静态资源 7 天 immutable / index.html no-cache，见第 6 节 |

## 3. 工程结构

```
fullstack-deploy-check/
├── README.md            # 本件：实测读数唯一记录点（正文 35.5/35.6/35.7/表 35-2 读数来源）
├── _WORK-W申报.md       # 偏离申报（编排层裁决，正文零写操作）
├── .gitignore
└── _work/               # 过程件（不入库）
    ├── p220_recheck.py          # ch35 版对账脚本（沿 lab/ch32 形态，tag 默认 v0.1.4-20261215）
    ├── p220_recheck.log         # 对账回执（exit 2，mismatch=1）
    ├── p220_excerpt_diagnosis.txt # 35-11 两段定位 + 被跳过的 5 行逐行清单
    ├── ch35_tsc_noemit.log      # tsc --noEmit 输出（零输出）
    ├── ch35_ng_build.log        # ng build 全量输出（含 NG8102 警告原文）
    ├── ch35_dist_listing.log    # dist 文件清单+字节数
    ├── ch35_orval.log           # orval 生成输出
    ├── ch35_httpserver.log      # http-server 进程日志
    ├── ch35_httpserver_probe.log# http-server 探针（首页/资源/深层路由状态码）
    ├── ch35_walkthrough.log     # 联调逐页走查记录
    ├── probe_ch35_verify.mjs    # 联调探针脚本（401/200/库身份，确定性）
    ├── probe_ch35_verify.log    # 探针回执（ALL PASS）
    ├── migrate_ch35_verify.log  # drizzle-kit migrate 回执
    ├── seed_ch35_verify.log     # seed-db 灌库回执（9 表行数）
    ├── nextjs_dev_5101.log      # 既有实例占端口的失败启动记录（EADDRINUSE，W1 证据）
    ├── nextjs_dev_5102.log      # dev 进程日志
    └── ch35_ng_test.log         # ng test --no-watch 全量输出（W4 补测臂，2341 行，134/157）
```

## 4. 命令与输出原文

### 4.1 类型检查（实测项 2 前半；表 35-2 行 1）

```
$ npx tsc -p tsconfig.app.json --noEmit
（零输出）
```
（tag worktree 实测；`_work/ch35_tsc_noemit.log`；exit code 0）

### 4.2 生产构建（实测项 2 后半；表 35-2 行 3/4）

```
$ npx ng build
❯ Building...
✔ Building...
Initial chunk files | Names          |  Raw size | Estimated transfer size
main-CDJBSSEI.js    | main           | 730.10 kB |               140.41 kB
chunk-UJHRBNFX.js   | -              | 178.97 kB |                52.23 kB
styles-2ZHMVCWR.css | styles         |  10.11 kB |                 1.61 kB
chunk-SDPZQYXW.js   | -              |   1.35 kB |               478 bytes

                    | Initial total  | 920.52 kB |               194.73 kB

Lazy chunk files    | Names          |  Raw size | Estimated transfer size
chunk-7O3LUVHO.js   | browser        |  67.80 kB |                17.83 kB
chunk-6A5K4LVC.js   | backend-config | 287 bytes |               287 bytes

Application bundle generation complete. [11.110 seconds] - 2026-12-29T05:26:30.883Z

（NG8102 警告一条，非致命，exit 0）：src/app/app-shell/app-switcher.ts:44:12
`a.clientName ?? "未知"` 左侧类型不含 null/undefined，?? 可安全移除（全文见 _work/ch35_ng_build.log）

Output location: …\saas-identity-platform-angular\_work\ch35-tag-worktree\dist\saas-identity-platform-angular
```

- browser 目录文件清单与字节数（17 文件，`_work/ch35_dist_listing.log` 原文）：

```
dist/saas-identity-platform-angular/3rdpartylicenses.txt 35706
dist/saas-identity-platform-angular/browser/chunk-6A5K4LVC.js 287
dist/saas-identity-platform-angular/browser/chunk-7O3LUVHO.js 67799
dist/saas-identity-platform-angular/browser/chunk-SDPZQYXW.js 1350
dist/saas-identity-platform-angular/browser/chunk-UJHRBNFX.js 178968
dist/saas-identity-platform-angular/browser/index.html 7752
dist/saas-identity-platform-angular/browser/main-CDJBSSEI.js 730096
dist/saas-identity-platform-angular/browser/media/material-icons-JLIDJUWE.woff 164912
dist/saas-identity-platform-angular/browser/media/material-icons-LEZCGFVT.woff2 128352
dist/saas-identity-platform-angular/browser/media/material-icons-outlined-7BWLPMFK.woff2 155276
dist/saas-identity-platform-angular/browser/media/material-icons-outlined-PCUTWIDZ.woff 182028
dist/saas-identity-platform-angular/browser/media/material-icons-round-SLOHZIXU.woff 206260
dist/saas-identity-platform-angular/browser/media/material-icons-round-WEHMTW23.woff2 173620
dist/saas-identity-platform-angular/browser/media/material-icons-sharp-HCCYMPXE.woff2 135984
dist/saas-identity-platform-angular/browser/media/material-icons-sharp-U4OLFP3G.woff 156236
dist/saas-identity-platform-angular/browser/media/material-icons-two-tone-LCGWGE2N.woff 339600
dist/saas-identity-platform-angular/browser/media/material-icons-two-tone-M5N5K6F5.woff2 215704
dist/saas-identity-platform-angular/browser/styles-2ZHMVCWR.css 10110
```

- 产物哈希文件名（表 35-2 行 4）：`main-CDJBSSEI.js` / `chunk-*.js` / `styles-2ZHMVCWR.css` / `media/*` 均带内容哈希；tag angular.json `"outputHashing": "all"`（L30 实录）。
- 预算段：tag angular.json `budgets` 0 命中（grep 实核），本次输出零预算警告——默认基线未触发（正文「预算段未配置，计量走框架默认基线」实测成立）。

### 4.3 Orval 生成（实测项 4；表 35-2 行 12；35.5 散文读数来源）

```
$ npx orval --config orval.config.ts
🍻 orval v7.21.0 - A swagger client generator for typescript
saas: Cleaning output folder
🎉 saas - Your OpenAPI spec has been converted into ready to use orval!
```
（exit code 0。input= `../saas-identity-platform-shared/generated/openapi/openapi.yaml`；在 tag worktree 下相对路径解析到 `_work/`，以 junction 挂接共享仓后运行成功——工程侧处置，见 `_WORK-W申报.md` 无关正文）

- `src/api/endpoints/` 目录结构（clean 后重产，12 个 tag 目录 + model）：

```
src/api/endpoints/
├── admin-clients/    ├── admin-tenants/   ├── admin-users/
├── auth/             ├── client-menus/    ├── clients/
├── me/               ├── oauth/           ├── tenant-applications/
├── tenant-members/   ├── tenant-role-menus/ ├── tenant-roles/
└── model/            # 契约类型集中目录
```

- 35.5 散文点名的五个本章 tag 目录（tenant-members / admin-users / tenant-applications / admin-clients / client-menus）逐一在列，实测成立。

### 4.4 静态托管探针（实测项 5；清单 35-10 第 3 条命令）

```
$ npx http-server dist/saas-identity-platform-angular/browser -p 8080
（后台启动，_work/ch35_httpserver.log）

== GET / (首页)            -> 200 7752B   （index.html，title「SaaS 多租户多应用身份平台 Angular」）
== GET /main-CDJBSSEI.js   -> 200 730096B （带哈希主包）
== GET /styles-2ZHMVCWR.css-> 200 10110B  （带哈希样式）
== 深层路由刷新（状态码记录，宿主无 Docker，不实测 nginx try_files，第 24 章 24.7 交底）:
   GET /tenants              -> 404
   GET /admin/users          -> 404
   GET /tenants/t1/members   -> 404
   GET /admin/clients        -> 404
```
（深层路由 404 = http-server 无 SPA 回退的预期行为，只作状态码记录；nginx 侧回退行为以第 6 节 nginx.conf 静态核对为准。原文 `_work/ch35_httpserver_probe.log`）

### 4.5 联调走查（实测项 3；表 35-2 行 7 读数来源）

起后端：`DATABASE_URL=postgresql://postgres:postgres@127.0.0.1:54321/saas_ch35_verify npx next dev -p 5102`（**:5101 被既有 dev 实例占用，见 W1**；本机端口实录见 `_work/nextjs_dev_5102.log`，Ready in 7.8s）。

库准备两步（命令与回执原文在 `_work/migrate_ch35_verify.log` / `_work/seed_ch35_verify.log`）：

```
$ DATABASE_URL=…saas_ch35_verify DRIZZLE_MIGRATIONS_DIR=<shared>/drizzle \
  npx drizzle-kit migrate --config=drizzle.runtime.config.ts
[✓] migrations applied successfully!            （0000-0002 三段迁移，先 CREATE EXTENSION "uuid-ossp"，见 W3）

$ DATABASE_URL=…saas_ch35_verify node scripts/seed-db.mjs
[seed-db] 验证（各表行数）：
  tenant 3 / oauth_client 2 / sys_user 5 / sys_role 4 / tenant_member 6 /
  tenant_member_role 6 / tenant_application 3 / sys_menu 42 / sys_role_menu 44
[seed-db] ✅ 灌库完成。
```

逐页走查（curl 记录，`_work/ch35_walkthrough.log` 原文；种子租户 ACME id=`00000000-…-000000000001`）：

| 页 | 路由 | 状态 | 读数 |
| --- | --- | --- | --- |
| 登录页 | GET /login | 200 | 12963B，title「SaaS Identity Platform」 |
| 首页/租户列表 | GET /tenants | 200 | 12982B（列表客户端取数，SSR 面不含租户名，数据面见 API 探针） |
| 租户成员 | GET /tenants/…0001/members | 200 | 15681B |
| 租户应用 | GET /tenants/…0001/applications | 200 | 15726B |
| 平台用户列表 | GET /admin/users | 200 | 14116B |
| 应用维护页 | GET /admin/clients | 200 | 14134B |
| 健康探针 | GET /api/health | 200 | `{"status":"ok"}` |

真后端 API 探针（三键 JWT 沿第 33 章骨架，`_work/probe_ch35_verify.log` 原文，脚本 `probe_ch35_verify.mjs`）：

```
[1] GET /api/v1/me/tenants 无 token -> 401 {"code":"UNAUTHORIZED","message":"Missing JWT sub"}
[2] GET /api/v1/me/tenants 带 token -> 200
    （alice 两租户成员关系：acme+globex，roleIds/status/joinedAt 全字段）
[3] GET /api/v1/tenants/acme/members 带 token -> 200 total=3
[4] pg_stat_activity（服务侧连接）: [{"datname":"saas_ch35_verify","n":1}]
[probe] ALL PASS
```

- 探针①②=「不带凭据 401、带凭据 200」两拍（35.6 探针骨架的 saas 侧复刻）；探针④=库身份实证：nextjs dev 进程的服务连接落在 `saas_ch35_verify`，读不到即判定不同源的语义达成。
- 宿主替代口径交底：CI 的 postgres:16 服务容器与真容器链路不在本实测内（宿主无 Docker，第 24 章 24.7 节），本节覆盖起后端、登录页、列表取数、API 两拍与库身份，与正文 35.6 口径一致。

### 4.6 单元测试（表 35-2 行 2；W4 补测臂，2026-12-29）

```
$ DATABASE_URL=postgresql://postgres:postgres@127.0.0.1:54321/saas_ch35_verify npx ng test --no-watch
（tag worktree v0.1.4-20261215 实测；全量输出 `_work/ch35_ng_test.log`，2341 行）

[global-setup] 1/5 灌种子（shared/scripts/seed-db.mjs → 目标库）…
[global-setup] 2/5 :5101 不健康，拉起 own nextjs dev 进程…
[global-setup] 3/5 真 JWT 铸造完成（sub=alice, tenant_id=acme）
[global-setup] 4/5 真服务验签探针通过（/me 200 + 无 Bearer 401）
[global-setup] 5/5 库身份探针通过（服务与目标库同源）
（global-setup 跑两轮：第一轮自拉 :5101，第二轮复用——五步两轮全过）

 Test Files  3 failed | 21 passed (24)
      Tests  23 failed | 134 passed (157)
   Duration  567.88s (transform 656ms, setup 2.63s, import 1.31s, tests 547.67s, environment 7.05s)
```

- **「CI 档起真后端」口径达成**：真链路基座五步全过——TRUNCATE+全量重灌 `saas_ch35_verify` → 自拉真 nextjs dev **:5101**（`DATABASE_URL` 显式 env 注入，优先级高于 .env.local；库身份探针实证服务与目标库同源）→ 真 JWT（sub=alice, tenant_id=acme）→ 验签双拍（/me 带 Bearer 200 + 无 Bearer 401）。前置处置（停 :5101 残留实例、补 `_work/saas-identity-platform-nextjs` junction）见 `_WORK-W申报.md` W5。
- **通过面 134/157（21 个 spec 文件全绿）**：覆盖登录页真凭证链（「登录成功（真凭证 alice/dev123456 真 POST :5101）→ session 写 localStorage + 跳 /tenants」实绿）、tenant-list / app-list / admin-users / role-list / user-list 渲染与交互面、backend-config / app-shell / SSO 回跳参数、real-chain 探针（拦截器+orval+真后端返回种子 alice）。
- **23 failed 集中三文件：role-menu-grant-page 13、menu-tree-page 9、tenant-applications-list-page 1**，全部同源=tag 冻结期 spec 锚与现行 shared 种子契约不符：tag spec 期待 lab-management 菜单 28 行、应用含 erp/crm；现行链路 shared `cc7e9a4`（2026-12-28 人裁）已剔除 erp/crm，lab-management 实渲染 42 项。红形态三类：「seeds 缺应用 erp/crm」「expected 42 to be 28」、等待锚行数不达的 30s 超时。主仓 main 侧 spec 已随后变更改锚（`1e38572`「erp/crm 剔除回放——三面改锚」），冻结 tag spec 属变更前状态。读数裁决与复跑口径见 `_WORK-W申报.md` W6（vitest 汇总后未自退——句柄挂起，taskkill 收尾，管道回收 exit 1，与 23 failed 语义一致）。

## 5. fence ↔ tag 逐字对账（实测项 1）

对账脚本：`_work/p220_recheck.py`（沿 lab/ch32 同名脚本形态改造，ch35 版全部围栏为 tag 摘录）；输入=`chapters/chapter-035.md`（已拼装正文）；tag 对照一律 `git show v0.1.4-20261215:<path>`。清单 35-10 为命令型 bash 无 source，不在对账列（沿盘上体例）。

```
[OK] 代码清单35-1: 用户列表操作列（五个动作各挂一枚标记） | src/app/pages/user-list-page.html | 18 行逐字命中（含 0 处显式省略段）
[OK] 代码清单35-2: 生成服务与契约类型的引入 | src/app/pages/user-list-page.ts | 12 行逐字命中（含 0 处显式省略段）
[OK] 代码清单35-3: 成员列表查询（五元缓存键） | src/app/pages/user-list-page.ts | 21 行逐字命中（含 0 处显式省略段）
[OK] 代码清单35-4: 变更后的统一失效出口 | src/app/pages/user-list-page.ts | 3 行逐字命中（含 0 处显式省略段）
[OK] 代码清单35-5: 候选搜索防抖三行 | src/app/pages/user-list-page.ts | 4 行逐字命中（含 0 处显式省略段）
[OK] 代码清单35-6: 订阅列表键与状态码三态 | src/app/pages/tenant-applications-list-page.ts | 8 行逐字命中（含 0 处显式省略段）
[OK] 代码清单35-7: 应用维护页操作列 | src/app/pages/app-list-page.html | 22 行逐字命中（含 0 处显式省略段）
[OK] 代码清单35-8: 菜单树操作列（编辑与移动） | src/app/pages/menu-tree-page.html | 10 行逐字命中（含 0 处显式省略段）
[OK] 代码清单35-9: Orval 配置（合约输入与 tags-split 输出） | orval.config.ts | 17 行逐字命中（含 0 处显式省略段）
[MISMATCH] 代码清单35-11: 后端取值函数与登录 clientId 承载位 | src/api/backend-config.ts | 段首行: 'export function getApiBaseUrl(): string {'
SUMMARY: 9/10 带源围栏逐字命中, mismatch=1
```
（exit 2；35-11 诊断：两段各自逐字命中——getApiBaseUrl 块 8 行 tag L99-106、LOGIN_CLIENT_ID 注释块 8 行 tag L112-119——但 tag 侧两段之间有 5 行未入围栏且无省略行标注：空行 + `export function getApiMode(): string { return "nextjs"; }` 4 行。逐行清单 `_work/p220_excerpt_diagnosis.txt`；处置建议见 `_WORK-W申报.md` W2）

## 6. 部署两件静态核对（实测项 6；表 35-2 行 5/6 读数来源）

tag 侧文件原文实核（`git show v0.1.4-20261215:…`）：

| 表 35-2 检查项 | tag 实码 | 判定 |
| --- | --- | --- |
| SPA 回退配置（行 5） | nginx.conf `location / { try_files $uri $uri/ /index.html; }` | 回退到 index.html，配置在仓，**对上** |
| index.html 缓存策略（行 6） | `location = /index.html { add_header Cache-Control "no-cache, no-store, must-revalidate"; }` + 静态资源正则 location（js/css/woff2?/svg/png 等扩展名段）`{ expires 7d; add_header Cache-Control "public, immutable"; }` | 显式禁缓存 + 静态资源 7 天长缓存，**对上** |
| Dockerfile 在仓（35.7 散文） | 多阶段（node:24-alpine builder → nginx:alpine runtime），`COPY --from=builder /app/dist/saas-identity-platform-angular/browser /usr/share/nginx/html`，`COPY nginx.conf /etc/nginx/conf.d/default.conf`，EXPOSE 80 + HEALTHCHECK | 与正文「多阶段，第 24 章清单 24-11 同款思路」**对上** |
| deploy/nginx-vps.conf.example（35.7 散文「另备」） | `deploy/nginx-vps.conf.example` 在 tag 内实存（git cat-file -e 过） | **对上** |

容器运行/镜像构建不在实测记录内（宿主无 Docker，第 24 章 24.7 节交底；本节纯静态核对）。

## 附：实测六项结果一行报

工程件数=3 盘上件（README + W申报 + .gitignore）+ _work 17 过程件；tsc **EXIT 0** / ng build **EXIT 0**（Initial 920.52 kB，17 文件）；P220 mismatch 数 **1**（35-11 非连续节选，内容逐字）；联调走查 **7 页全 200 + API 探针 4 拍 ALL PASS**（:5102，W1）；orval **EXIT 0**（12 tag 目录 + model）；ng test（W4 补测臂）**134/157 过、23 failed 三文件**（tag spec vs 现行种子契约漂移，W6）；W 申报条数 **7**。
