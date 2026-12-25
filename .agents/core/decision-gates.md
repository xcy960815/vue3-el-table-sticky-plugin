# 决策门槛

本文件是横切规则，适用于 bug 修复、功能调整、测试补充、文档维护与代码审查。

## 可以直接做

确认真实调用链后，以下改动可直接完成并说明影响范围与验证方式：

- 不改变公开 API、指令选项语义或默认行为的小范围 bug 修复与回归测试补充。
- 在 `plugin/__tests__/` 中补充 Vitest 单元测试或复现用例。
- 修正 TypeScript 类型提示、ESLint 错误、Prettier 格式或明显的未使用局部变量。
- 调整 `src/` 本地 Demo 页面文案或示例数据，不影响 `plugin/` 核心逻辑。
- 与已确认行为保持一致的 `README` / `docs/` 说明勘误，以及已确认 `.agents/` 规则的措辞微调。

## 必须先提示用户确认

若用户未明确授权，遇到以下情况不要擅自决定；用户已明确要求时，在授权范围内执行并说明影响：

### 公开 API 与指令行为

- 新增、删除、重命名或修改 `v-sticky` 指令选项、默认值或优先级（`offsetTop`、`scrollTarget`、`boundary`、`observe`、`strategy`、`zIndex`、`activeClass`）。
- 删除或改变旧别名字段（`top`、`parent`、`willBeChangeElementClasses`）的兼容逻辑。
- 修改 `plugin/index.ts` 的导出形态（默认导出、`vue3TableStickyPlugin` 具名导出、导出类型名）或 UMD 全局名 `Vue3ElTableStickyPlugin` / `globals.vue`。
- 改变 `strategy: 'sticky'` 的回退策略、Element Plus `el-table` 固定 `height` 提示行为或 `activeClass` 默认类名 `'fixed'`。

### 跨模块结构与依赖

- 修改 `package.json` 的 `dependencies` / `peerDependencies` / `devDependencies` / `main` / `module` / `types`。
- 调整 `plugin/` 核心模块拆分、新建平行工具文件或引入新的运行时依赖。
- 改动多表 `z-index` 注册与错层策略，影响既有页面层叠表现。

### 构建、文档部署与 CI 发布流程

- 修改 `.github/workflows/npm-publish.yml`（含 OIDC trusted publishing、`--provenance`、版本校验）或 `.github/workflows/deploy-docs.yml`。
- 修改 `vite.plugin.config.ts`、`rollup.dts.config.mjs`、`tsconfig.plugin.json`、`vitest.config.ts`、`eslint.config.mjs`、`.prettierrc`。
- 修改 `.husky/`、`.lintstagedrc.json`、`commitlint.config.cjs`、版本号或 git tag。
- 未获授权执行 `git commit`、`git push`、合并分支或发布动作。

### 规则沉淀

发现值得沉淀的新规则时，可按以下模板提出建议。写入 `.agents/` 前需获得用户对该规则的授权；已获批时直接写入。

```text
发现一个可能值得沉淀的新规则：
- 场景：
- 风险：
- 建议规则：
- 建议放入哪个 .agents 文件：
```

## 精简优先规则

- **防过度防御**：几乎不会发生的边界或并发问题，先讲清概率并经用户确认后再加，严禁为“理论上更稳”私自膨胀代码。
- **入口单次校验**：`binding.value`、`installOption` 与 DOM 选择器解析只在边界校验一次（`TableStickyPlugin.resolveOptions`、`ElementPlusTableAdapter`、`ScrollContainerResolver`），内部靠类型系统流转，禁止层层重复判空。
- **拒绝提前抽象**：只有一个真实调用方的逻辑留在当前模块附近；至少 2 个长期真实调用方或隔离明确复杂性时才抽到 `utils.ts` / `dom.ts` 等共享模块。
- **控制复杂度**：非必要不用 `try/catch`（禁止 `throw` + 紧邻 `catch` 当局部控制流），能单函数清晰搞定的别硬拆；语义不同路径保持分开，不硬合带开关的函数。
- 写新代码前先用 `rg` 查重，优先复用 `plugin/` 已有实现；不主动增加无需求依据的历史兼容层或兜底分支。
- TS/JS 新代码禁写 `any`（仓库 `eslint.config.mjs` 虽然关闭了 `@typescript-eslint/no-explicit-any`，但新增代码仍应使用精确类型，外部/错误边界收窄后消费）。
- 改完后相关代码默认追求变少；若代码量增加，交付说明须写明新增代码承担的真实业务职责。

## 极简代码洁癖规则

- 新增或修改代码时，主动评估能否通过删除、内联、复用或合并解决，而非增加包装层或新文件。
- 优先删除死代码、无消费方的旧兼容兜底、无效默认值、重复校验以及只调用一次的私有包装函数。
- 每次修改现有方法时核对职责归属：指令桥接留在 `index.ts`，生命周期编排留在 `table-sticky.ts`，容器解析留在 `scroll-container.ts`，几何计算留在 `geometry.ts`，样式应用留在 `renderer.ts`，多表层叠留在 `z-index-registry.ts`。
- 方法放错层级时，在可控边界内直接迁移并同步更新导入、引用、测试与 JSDoc，不保留空壳转发文件。
- 公共 API、跨模块边界与复杂规则（如 `z-index` 扫描缓存时机、嵌套容器迁移、边界释放条件）应写表达真实业务语义的 JSDoc/注释；签名或行为变化时同步更新。
- 不为了行数更短牺牲可读性、DOM 清理可靠性或错误可追踪性。
