# Angular 22 从入门到项目实践 - 随书代码仓

## 关于本书

《Angular 22 从入门到项目实践》副标题「基于 Angular 22.x 与 TypeScript 6：Signals、Signal Forms、zoneless、SSR 全程，两个真实企业级项目」，属「前端与客户端开发系列」。全书以 Angular 22.2.x 为主线（TypeScript 6.0；@angular/material 22.2.5；vitest 4.0.8，版本实查自案例双仓冻结 tag 的 package.json，快照日期 2026-12-27），从 Signals 驱动的组件模型与 Signal Forms 起步，经 zoneless 变更检测与 SSR 水合的现代表面全程，走到两个真实企业级项目：实验室管理系统（lab-management-system-angular）与多租户 SaaS 身份平台（saas-identity-platform-angular）。

## 本书特点

- 双案例递进的全链路线：实验室管理系统 → 多租户 SaaS 身份平台，全部锚定真实可运行仓
- 每章一个可交付物：章级验证工程一律落 `lab/chNN/<工程名>/`，可复现、可 fork
- 现代 Angular 全程：Signals、Signal Forms、standalone、zoneless、SSR/水合、@defer 延迟加载贯穿全书
- 工程化主线：契约先行（orval 生成层）、类型与测试质量门（vitest）、渐进增强与部署贯穿全书

## 案例仓库

| 仓库名 | 说明 | 冻结 tag |
| :----- | :--- | :------- |
| [lab-management-system-angular](https://github.com/zcqiand/lab-management-system-angular) | 实验室管理系统（Angular 22 + Material；项目一锚定仓） | `v0.1.2-20261215` |
| [saas-identity-platform-angular](https://github.com/zcqiand/saas-identity-platform-angular) | 多租户多应用 SaaS 身份平台（Angular 22 + Material；项目二锚定仓） | `v0.1.4-20261215` |

> 两个案例仓库均为可运行仓，书中所有代码与实验数据可在冻结 tag 下复现。

## 代码清单说明

本书所有代码清单均收录于本目录，对应书稿中的代码块；章级验证工程一律放 `lab/chNN/<工程名>/`——一章可含多个工程，各工程独立可运行、自带 `.gitignore` 排除构建产物。

### 运行环境

```bash
# 章级验证工程（前置：Node 24，Angular CLI 22.x）
cd lab/chNN/<工程名>
npm install
npm test
```

### 目录结构

```
lab/
chNN/<工程名>/
```

## 联系我们

- 代码仓问题反馈：https://github.com/zcqiand/angular-book/issues
- 邮箱：1282301776@qq.com
