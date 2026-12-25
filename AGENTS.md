# vue3-el-table-sticky-plugin AI 协作入口

本文件是后续 AI 进入本仓库时的薄入口与规则索引。长期有效的执行规则与稳定知识放在 `.agents/`；`docs/` 是对外发布的 **VitePress 双语文档站**（英文 `/` 与中文 `/zh-CN/`），不是临时草稿目录。

## 先读什么

开始实现或排障前，按任务影响范围建立上下文：

1. 涉及项目结构、模块职责、文档归属或构建/发布边界时，读 [project-overview.md](.agents/core/project-overview.md)。
2. 判断改动是否可以直接执行或必须先确认、以及代码精简要求时，读 [decision-gates.md](.agents/core/decision-gates.md)。
3. 运行命令前核对 `package.json` 的真实 `scripts`，按 [verification.md](.agents/core/verification.md) 选择最小充分验证。
4. 涉及 Git 提交、合并、分支或推送时，读 [git-contribution-hygiene.md](.agents/standards/git-contribution-hygiene.md)。
5. 涉及公开 API 或使用说明时，同步对照 `README.md`、`README.zh-CN.md` 与 `docs/` 对应页面。

## 规则索引

- [project-overview.md](.agents/core/project-overview.md)：项目定位、目录职责、`plugin/` 真实调用链、VitePress 文档站与发布边界。
- [decision-gates.md](.agents/core/decision-gates.md)：可直接执行与需确认的边界、规则沉淀模板、精简优先与极简代码洁癖规则。
- [verification.md](.agents/core/verification.md)：真实脚本清单、Vitest 回归验证与按风险分级的最小充分验证要求。
- [git-contribution-hygiene.md](.agents/standards/git-contribution-hygiene.md)：固定提交身份、Merge commit 合并规则、AI 尾注禁令、Husky 钩子与网络回退通道。

## 项目事实

- 本项目是一个 Vue 3 指令插件，通过 `v-sticky` 让 Element Plus 2.x 的 `el-table` 表头在页面或指定滚动容器内吸顶；对等依赖为 `vue@^3.2.13`。
- 核心实现位于 `plugin/`，本地演示与调试应用位于 `src/`，单元测试位于 `plugin/__tests__/`（Vitest + `jsdom`）。
- 渲染机制采用 `fixed` 定位；`strategy: 'sticky'` 为预留选项，目前会打印提示并回退到 `fixed` 路径。
- 发布包通过 `vite.plugin.config.ts` 产出 `dist/vue3-el-table-sticky-plugin.esm.js` 与 `dist/vue3-el-table-sticky-plugin.umd.js`，并通过 `tsconfig.plugin.json` 与 `rollup.dts.config.mjs` 生成 `types/vue3-el-table-sticky-plugin.d.ts`。
- 自动化发布位于 `.github/workflows/npm-publish.yml`，监听 `v*.*.*` tag，使用 GitHub Actions **OIDC trusted publishing**（`id-token: write` + `npm publish --provenance`），不使用静态 npm Token。
- 文档部署位于 `.github/workflows/deploy-docs.yml`，推送 `master` 分支时构建并发布 `docs/.vitepress/dist` 到 GitHub Pages。

## 默认工作方式

1. 先确认需求属于哪个功能域（指令生命周期、选项解析、滚动容器、几何计算、DOM 渲染、z-index 注册表、文档站或 Demo）及用户可见行为。
2. 查找真实入口文件（`plugin/index.ts` → `plugin/table-sticky.ts` → 对应协作模块），不只凭文件名猜测。
3. 核对上下游边界：指令 `installOption` 与 `binding.value` 的优先级、旧字段别名（`top`、`parent`、`willBeChangeElementClasses`）、多表共存与容器迁移、以及 Demo/类型声明/文档站是否受影响。
4. 新增函数、工具或测试辅助方法前，先用 `rg` 查重，优先复用 `plugin/utils.ts`、`plugin/dom.ts`、`plugin/geometry.ts` 与 `plugin/__tests__/fixtures.ts`。
5. 对照 `.agents/core/decision-gates.md` 判断是否需要先提示用户确认。
6. 保持现有分层：指令注册、生命周期协调、滚动容器解析、观察器、几何计算、渲染与 z-index 注册各自职责清晰。
7. 做最小必要修改，不顺手重构无关模块。
8. 按 `.agents/core/verification.md` 执行最小充分验证（`pnpm test`、`pnpm lint` 等），并说明未验证项。
9. 未获用户明确授权不提交、不推送、不合并或改写历史；提交和推送遵守 `.agents/standards/git-contribution-hygiene.md`。

## 代码取舍

- **防过度防御**：几乎不会发生的边界或并发问题，先讲清概率并经用户确认后再加，严禁为“理论上更稳”私自膨胀代码。
- **入口单次校验**：外部数据（指令 `binding.value`、`installOption`、DOM 选择器与宿主元素）只在边界校验一次，内部靠类型系统流转，禁止层层重复判断。
- **拒绝提前抽象**：单次使用的逻辑就近内联（至少 2 个长期真实调用方或隔离明确复杂性才抽公共模块），禁止无边界价值的换名/透传包装。
- **控制复杂度**：非必要不用 `try/catch`（禁止 `throw` + 紧邻 `catch` 当局部控制流），能单函数清晰搞定的别硬拆；语义不同路径保持分开，不硬合带开关的函数。
- **严格类型与减法优先**：TS/JS 新代码禁写 `any`（外部/错误边界收窄后消费）；改完默认追求相关代码变少，变多时必须是新的真实业务行为。

## 不要碰的内容

默认不要手工编辑以下生成物、依赖或缓存目录：

- `node_modules/`
- `dist/`
- `temp/`
- `docs/.vitepress/cache/`
- `docs/.vitepress/dist/`
- `.pnpm-store/`

`types/vue3-el-table-sticky-plugin.d.ts` 由 `pnpm build:plugin:types` 生成，仅在有意执行插件构建更新发布类型声明时变更。严禁在仓库文件、文档或提交说明中写入任何明文密钥或 Token。

## 交付要求

每次交付至少说明：

- 改了什么。
- 为什么这么改。
- 做了哪些验证。
- 没有验证什么或还依赖哪些外部环境。
