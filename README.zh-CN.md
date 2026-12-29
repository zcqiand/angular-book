# Angular 22 从入门到项目实践 - 代码清单

[English](README.md) | 简体中文

## 关于本书

学 Angular 的老路子是跟着 TODO 示例敲一遍组件语法，进到真实项目却发现：表单校验散落在模板里收不拢，路由守卫与权限是两套各写各的，数据请求没有缓存失效策略，到部署环节环境变量一团乱。本书围绕这条真实工程链展开，四卷 35 章从组件与模板的心智模型起步，经 Signals、依赖注入与表单，到路由、数据请求、状态与构建质量，最后以两个真实案例仓收束：实验室管理系统与企业级 SaaS 身份平台（多租户、统一认证、RBAC），每章给出一个可验收交付物。

本书写给有 TypeScript 与前端基础、想系统掌握 Angular 22 现代写法（Signals、standalone、zoneless、Signal Forms、@defer）的初中级前端工程师，也写给从其他框架转入 Angular、需要一份对齐企业级工程实践路线的开发者。全书讲解与示例都建立在当前稳定版之上，版本敏感表述标「截至 Angular v22.x」，全部实测读数来自随书 lab 验证工程与案例仓冻结 tag，可离线重跑。

读完本书，你能带走一条完整的实战链：一套含主从与关联数据的 CRUD 页面、一个接样到归档的流程引擎对照实现、一份租户切换与按钮级权限的锚点对照表、一条带 Orval 生成客户端与缓存失效的数据请求链，以及两份案例仓的全栈部署检查清单。

## 本书特点

- 双案例仓贯穿实战卷：卷四以两个真实仓为宿主（lab-management-system-angular、saas-identity-platform-angular），引用一律锚定冻结 tag（v0.1.2 / v0.1.4-20261215），代码摘录逐字可对账。
- 每章一个可验收交付物：对照卡、表单页、路由决策表、状态迁移图、部署清单，读完能拿出可运行的东西。
- 章级验证工程（lab/chNN）随书仓配套：每章实测读数（构建体积、测试通过率、联调探针）以 lab 工程实测记录为准，仓内 README 留存复跑步骤。
- 版本代际口径全书统一：新项目默认值（standalone、zoneless、Signal Forms）与迁移行为逐机制锚定，双轨陈述不混写；框架行为断言以实测为准，不凭文档印象。
- 非正向路径如实交底：tag 实码未实现项、测试失败归因、行为变化点在正文显式标注，不用「通过」糊过读数缺口。

## 案例仓库

本仓为按章拆分的章节代码摘录与章级验证工程（lab/chNN）；完整案例工程在下列两仓，书内引用一律以冻结 tag 为准。

| 仓库名 | 说明 |
| :--- | :--- |
| lab-management-system-angular | 卷四案例一：实验室管理系统（第 29-33 章），表单、表格、路由与测试实战，冻结 tag v0.1.2-20261215，https://github.com/zcqiand/lab-management-system-angular |
| saas-identity-platform-angular | 卷四案例二：企业级 SaaS 身份平台（第 34-35 章，多租户/统一认证/RBAC；第 30 章认证链路为两案例衔接对照），冻结 tag v0.1.4-20261215，https://github.com/zcqiand/saas-identity-platform-angular |

## 代码清单说明

本书所有代码清单均收录于本目录，对应书稿中「代码清单 N-M」标题块。

### 运行环境

```bash
- Node.js v24.15.0 与 npm 11.12.1（本书实测环境）。
- Angular 22 基线 ^22.2.0，Angular Material 与 CDK ^22.2.5（双案例仓 package.json 实查，实际锁定以冻结 tag 的 lockfile 为准）。
- 测试基线：vitest 4.x（纯 TS spec 裸 `npx vitest run` 直跑；组件 spec 走 `npx ng test --no-watch --include=<spec path>`）。
- 离线复跑：lab/chNN 各工程独立可运行，构建与测试命令见随书仓各工程 README；联调探针类工程（ch33/ch35）按其 README 起本地后端，不依赖任何外部云服务。
- 版本敏感特性（默认值、迁移行为、已废弃 API）以 angular.dev 当期文档与随书验证工程实测为准，快照口径见附录 B 版本对照表。
```

### 目录结构

```
src/
├── 代码清单1-* … 代码清单35-*   # 第 1-35 章，共 363 个清单文件（命名「代码清单N-M_ 描述.扩展名」）
└── extracted_code_manifest.json   # 全部清单索引（title/lang/chapter_file/line/extracted_file/source）
```
