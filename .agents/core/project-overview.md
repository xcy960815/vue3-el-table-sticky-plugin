# 项目概览与文档归属

## 项目定位

`vue3-el-table-sticky-plugin` 是一个面向 Vue 3 + Element Plus 2.x 的指令插件仓库，通过 `v-sticky` 实现 `el-table` 表头在页面或自定义滚动容器中的吸顶效果。

- 包名：`vue3-el-table-sticky-plugin`（MIT，对等依赖 `vue@^3.2.13`）
- 入口文件：`plugin/index.ts`（默认导出 `{ install }`，具名导出 `vue3TableStickyPlugin`、`InstallOption`、`StickyOptions`）
- 文档站：`https://xcy960815.github.io/vue3-el-table-sticky-plugin/`

## 目录职责与调用链

```text
plugin/
├── index.ts              # Vue 插件安装入口与 v-sticky 指令 mounted/updated/unmounted 桥接
├── table-sticky.ts       # TableStickyPlugin：WeakMap 状态管理、选项合并、生命周期编排
├── adapter.ts            # ElementPlusTableAdapter：解析 el-table 关键 DOM 节点
├── scroll-container.ts   # ScrollContainerResolver：解析并校验滚动容器与祖先关系
├── controller.ts         # StickyController：监听绑定、rAF 调度、销毁与选项更新
├── observer.ts           # 尺寸变化观察器（ResizeObserver）管理
├── geometry.ts           # 吸顶阶段（inactive/stuck/released）与位置几何计算
├── renderer.ts           # 表头样式、placeholder 与 activeClass 应用/还原
├── z-index-registry.ts   # 多吸顶表头自动 z-index 注册与错层协调
├── dom.ts                # DOM 查询与公共辅助
├── utils.ts              # 通用工具函数
├── type.ts               # 插件内部与对外 TypeScript 类型定义
└── __tests__/            # Vitest + jsdom 单元与回归测试

src/                      # 本地 Vite Demo 应用（多表、动态 top、父容器滚动等场景）
docs/                     # 对外发布的 VitePress 双语文档站（非临时材料目录）
types/                    # 构建生成的包级类型声明（vue3-el-table-sticky-plugin.d.ts）
.github/workflows/        # deploy-docs.yml（GitHub Pages）与 npm-publish.yml（OIDC 发布）
```

核心调用链：`v-sticky 指令钩子 (plugin/index.ts)` → `TableStickyPlugin` → `ElementPlusTableAdapter` / `ScrollContainerResolver` → `StickyController` → `observer` / `geometry` / `renderer` / `z-index-registry`。

## 测试与发布事实

- **Vitest**：配置文件为 `vitest.config.ts`，使用 `jsdom` 环境，别名 `@plugin` 指向 `plugin/`，用例匹配 `plugin/__tests__/**/*.test.ts`，覆盖嵌套滚动容器（issue #3 回归）、观察器、滚动容器解析、工具函数与 `z-index` 缓存时机/注册表。
- **构建产物**：`pnpm build:plugin` 依次清理 `temp/`、运行 `vite.plugin.config.ts` 生成 `dist/vue3-el-table-sticky-plugin.{esm,umd}.js`、运行 `tsc -p tsconfig.plugin.json && rollup -c rollup.dts.config.mjs` 生成 `types/vue3-el-table-sticky-plugin.d.ts`、再清理 `temp/`。
- **OIDC trusted publishing**：`.github/workflows/npm-publish.yml` 仅在推送 `v*.*.*` tag 时触发，声明 `permissions: contents: read, id-token: write`，校验 tag 版本与 `package.json` 一致，运行 `pnpm lint` 与 `pnpm build:plugin`，安装最新 `npm` CLI 后通过 `npm publish --provenance` 发布至 npm，不依赖静态 `NODE_AUTH_TOKEN`。
- **UMD 全局约定**：`vite.plugin.config.ts` 中 `external: ['vue']` 且 `globals: { vue: 'vue' }`，全局名为 `Vue3ElTableStickyPlugin`，变更导出形态前须确认兼容性。

## 文档归属规则

本项目将文档分为两类：

- **`.agents/`**：长期有效、指导 AI 与维护者实现、排障、review 的执行规则与稳定架构边界（结论优先，不堆过程记录）。
- **`docs/`**：对外发布的 **VitePress 双语文档站**（英文 `docs/index.md`、`docs/guide/`；中文 `docs/zh-CN/`；配置在 `docs/.vitepress/config.mts`），通过 `.github/workflows/deploy-docs.yml` 部署至 GitHub Pages。`docs/` 是正式产品文档资产，**绝不能当作临时草稿或归档目录清理**。

维护规则：

1. 长期协作约束、验证要求、模块边界写入 `.agents/`。
2. 公开 API、安装步骤、示例或行为说明变更时，同步更新 `docs/`（中英文）与 `README.md` / `README.zh-CN.md`。
3. 不要把临时排障草稿或一次性过程笔记提交到 `docs/`。
