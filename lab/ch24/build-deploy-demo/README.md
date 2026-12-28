# build-deploy-demo（第 24 章随书工程）

本书（xr-know-035，Angular 22）第 24 章的演示工程，按章内代码清单手工装配：生产构建与产物哈希、构建期替换（fileReplacements）、运行期注入（config.json + provideAppInitializer）、Dockerfile 与 nginx 部署配置。页面本体保持最小：首屏展示构建期与运行期各自读到的 apiBaseUrl 与功能开关，便于对照两套机制。

## 与第 24 章代码清单对照

| 清单 | 内容 | 对应文件 |
| --- | --- | --- |
| 24-1 | 执行生产构建 `ng build` | 命令（见下方实测记录） |
| 24-2 | build 目标关键配置（节选） | `angular.json` |
| 24-3 | 构建并输出统计文件 `ng build --stats-json` | 命令（见下方实测记录） |
| 24-4 | 生成环境文件目录 `ng generate environments` | 命令（见下方实测记录） |
| 24-5 | 开发环境配置文件（逐字） | `src/environments/environment.ts` |
| 24-6 | 生产环境配置文件（逐字） | `src/environments/environment.production.ts` |
| 24-7 | 构建期注入的服务（逐字） | `src/app/api-endpoint.ts` |
| 24-8 | 运行期配置文件（逐字） | `public/assets/config.json` |
| 24-9 | 运行期配置持有者（逐字） | `src/app/runtime-config.ts` |
| 24-10 | 启动时加载运行期配置（逐字） | `src/app/app.config.ts` |
| 24-11 | 多阶段构建 Dockerfile（逐字） | `Dockerfile` |
| 24-12 | nginx 站点配置（逐字） | `nginx.conf` |
| 24-13 | 构建镜像并启动容器 | 命令（见下方「容器验证边界」） |
| 24-14 | 无 Docker 时的替代验证 | 命令（见下方实测记录） |

清单 24-2 为正文声明的节选：build 目标的 `browser`、`tsConfig`、`assets`、`styles` 等工程必备字段，以及 production 配置里的 `"outputHashing": "all"`，正文未展示、实物保留。`outputHashing` 与 `ng new` 生成的默认一致（见下方实测记录），产物文件名带内容哈希依赖这一字段。

清单 24-10 里 `provideRouter` 从 `@angular/router` 导入，`provideAppInitializer` 等其余成员从 `@angular/core` 导入（Angular 22.x 中 `@angular/core` 不导出 `provideRouter`）。

## 运行步骤

```bash
npm install
npx ng build
npx http-server dist/build-deploy-demo/browser -p 8080
```

浏览器打开 `http://localhost:8080/`。页面显示三个值：构建期 apiBaseUrl（来自打进包的环境文件）、运行期 apiBaseUrl 与 featureFlags.newCheckout（来自启动时请求的 `/assets/config.json`）。

## 实测记录

### 版本口径

| 项 | 版本 |
| --- | --- |
| Node | v24.15.0 |
| npm | 11.12.1 |
| @angular/core | 22.3.4（声明范围 ^22.2.0） |
| @angular/build | 22.3.2（声明范围 ^22.2.0） |
| @angular/cli | 22.3.2（声明范围 ^22.2.0） |
| @angular/compiler-cli | 22.3.4 |
| typescript | 6.0.3 |
| rxjs / tslib | 7.8.2 / 2.9.1 |
| http-server（npx 临时拉起） | 14.1.1 |

### 生产构建（清单 24-1）

`npx ng build`，退出码 0。默认执行 production 配置（`defaultConfiguration: "production"`），initial 总量 193.03 kB，未触及 500kB 警告档。产物目录：

```text
dist/build-deploy-demo/
├── 3rdpartylicenses.txt
├── browser-stats.json        ← 仅在加 --stats-json 时出现（见下）
└── browser/
    ├── index.html            ← 引用带哈希的 main-ISB7TCWG.js 与 styles-SH4KZPUG.css
    ├── main-ISB7TCWG.js      ← 193.02 kB（raw）
    ├── styles-SH4KZPUG.css   ← 41 bytes
    └── assets/
        └── config.json       ← 运行期配置原样进入产物
```

文件名里的 8 位大写段（ISB7TCWG / SH4KZPUG）即内容哈希。这一行为依赖 production 配置的 `"outputHashing": "all"`：本工程保留该字段（`ng new` 22.3.2 生成的默认 angular.json 同样带它，实测核对过模板），删掉它再构建时产物为不带哈希的 `main.js` / `styles.css`。

构建期替换的检索结果（表 24-1 第 1、2 行的本地验证方式）：在生产包 `main-ISB7TCWG.js` 中能检索到 `https://api.example.com`，检索不到 `http://localhost:4200/api`——打进包的是 environment.production.ts 的取值，开发文件没有进入产物。

### 开发配置构建（清单 24-1 的对照路径）

`npx ng build --configuration development`，退出码 0。产物为不带哈希的 `main.js` / `styles.css` 并各带一份 sourcemap（开发配置关闭优化、打开 sourceMap）。开发包 `main.js` 中能检索到 `http://localhost:4200/api`、检索不到 `https://api.example.com`——开发配置没有替换动作，用的是 environment.ts 本身的取值。两向合起来，fileReplacements 只在生产构建发生、且整文件替换的语义成立。

### 构建预算触发实验（24.3 节）

触发方式：临时把 App 组件的样式表 `src/app/app.css` 写成大批唯一选择器规则（每条形如 `.probeN{margin:0px;}`），逐档构建后还原。预算计量的是压缩后的样式体积，所以源文件的字节数要显著超过阈值才越线：

| 样式规模（源文件） | 压缩后计量 | 构建结果 |
| --- | --- | --- |
| 13.1 kB（600 条规则） | 5.90 kB | 警告 1 条，退出码 0，构建完成 |
| 21.9 kB（1000 条规则） | 9.90 kB | 警告 + 报错，退出码 1，构建失败 |

5.90 kB 档的警告原文：

```text
▲ [WARNING] src/app/app.css exceeded maximum budget. Budget 4.00 kB was not met by 1.90 kB with a total of 5.90 kB.
```

9.90 kB 档在警告之外追加报错原文（构建以失败结束）：

```text
▲ [WARNING] src/app/app.css exceeded maximum budget. Budget 4.00 kB was not met by 5.90 kB with a total of 9.90 kB.

✘ [ERROR] src/app/app.css exceeded maximum budget. Budget 8.00 kB was not met by 1.90 kB with a total of 9.90 kB.
```

两个方向与正文口径一致：4kB 警告线先于 8kB 报错线触发，越警告线只提示不失败，越报错线构建才失败。实验后样式表已删除、组件恢复原样，工程内不保留探针文件。

另记一笔：预算计量与压缩强相关，源文件写 5.4 kB 的重复规则（同一选择器）时，压缩去重后只余几十字节，不会触发警告；想复现超线要用足够多的不同选择器。

### 统计文件（清单 24-3）

`npx ng build --stats-json`，退出码 0。统计文件落在 `dist/build-deploy-demo/browser-stats.json`（与 `browser/` 平级，不在 browser 里面），逐入口与资源的体积可在文件里核对。

### 生成环境文件目录（清单 24-4）

`npx ng generate environments` 在 22.3.2 下的实际行为：`ng new` 生成的工程默认没有 `src/environments/` 目录（22.3.2 模板实测）；命令执行后输出 `CREATE src/environments/environment.development.ts`（内容为空壳 `export const environment = {};`），并给 angular.json 的 development 配置补一条 fileReplacements（environment.ts 换成 environment.development.ts）。本章工程保持正文的两文件模型（environment.ts=开发取值、environment.production.ts=生产取值、替换登记在生产配置里），因此删掉了生成的 development 变体文件与对应替换条目，再把两份文件补成本章的取值。读者照做时若多出 environment.development.ts，按本章模型处理即可。

### 运行期注入实测（清单 24-8 与 24-14）

`npx http-server dist/build-deploy-demo/browser -p 8080`（http-server 14.1.1）起静态服务后逐项请求：

| 请求 | 响应码 | 说明 |
| --- | --- | --- |
| `GET /` | 200 | index.html，719 字节，引用两个带哈希资源 |
| `GET /main-ISB7TCWG.js` | 200 | 192985 字节，application/javascript |
| `GET /styles-SH4KZPUG.css` | 200 | 41 字节，text/css |
| `GET /assets/config.json` | 200 | 89 字节，application/json |

`/assets/config.json` 的响应体：

```json
{
  "apiBaseUrl": "https://api.example.com",
  "featureFlags": { "newCheckout": true }
}
```

与 `public/assets/config.json` 逐字一致——public/assets 下的文件原样进入产物 browser/assets/，应用启动时按固定路径请求到它。运行期注入的验证范围是资源加载与配置请求；页面脚本里的启动时序（provideAppInitializer 等待 fetch 完成）在浏览器中执行，本记录不包含浏览器内的行为断言。

### 容器验证边界（清单 24-11 至 24-13）

编写本章的宿主机没有 Docker（Windows 11，未安装 Docker Desktop，也没有可用的容器后端）。清单 24-13 的 `docker build` 与 `docker run` 两条命令**未执行**，容器运行结果不在本次实测记录内。

Dockerfile（清单 24-11）与 nginx.conf（清单 24-12）以文件形态交付：多阶段构建的第一阶段在 node:24 镜像内 `npm ci` 并 `npm run build`，第二阶段只拷贝 `dist/build-deploy-demo/browser` 与 nginx 配置进 nginx:alpine。SPA 路由回退由 `try_files $uri $uri/ /index.html;` 提供（磁盘上没有对应文件时回到 index.html），静态资源缓存由 `expires 1y;` 与 `Cache-Control "public, immutable"` 提供——这两组行为以清单 24-12 的配置与 nginx 官方文档为准，读者可在装有 Docker 的环境中执行清单 24-13 验证容器侧行为：

```bash
docker build -t angular-book-demo .
docker run -p 8080:80 angular-book-demo
```

宿主侧已真实验证的部分：生产包完整产出（见上），静态服务器跑起产物目录后首页、带哈希资源与配置请求全部正常返回。http-server 只提供静态文件服务，路由回退与 gzip 压缩不在它的能力范围内，仍以 nginx 配置为准。
