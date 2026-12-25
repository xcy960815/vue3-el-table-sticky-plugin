# 验证规则

按改动风险选择最小充分验证，验证通过且无未解决风险时停止扩展。以下仅列出 `package.json` 中真实存在的脚本。

## 真实脚本清单

| 脚本 | 实际命令 | 用途 |
| --- | --- | --- |
| `pnpm test` | `vitest run` | 运行 `plugin/__tests__/**/*.test.ts` 全量单测（`jsdom` 环境） |
| `pnpm test:watch` | `vitest` | 本地调试监听测试 |
| `pnpm lint` | `eslint .` | ESLint 静态检查 |
| `pnpm lint:fix` | `eslint . --fix` | ESLint 自动修复 |
| `pnpm format:check` | `prettier . --check` | Prettier 格式检查 |
| `pnpm format` | `prettier . --write` | 全仓格式化（小改动避免默认执行） |
| `pnpm build` / `pnpm build:plugin` | `run-s clean:temp build:plugin:js build:plugin:types clean:temp` | 构建插件 JS（ESM/UMD）与 `.d.ts` 类型声明 |
| `pnpm build:demo` | `vite build` | 构建本地 Demo 应用 |
| `pnpm docs:build` | `vitepress build docs` | 构建 VitePress 文档站 |
| `pnpm dev` / `pnpm serve` | `vite` | 启动本地 Demo 开发服务器 |
| `pnpm docs:dev` | `vitepress dev docs` | 启动 VitePress 文档站本地预览 |
| `pnpm docs:preview` | `vitepress preview docs` | 预览已构建的文档站 |

说明：仓库未定义 `typecheck` npm script；插件类型检查实际发生在 `pnpm build:plugin:types`（`tsc -p tsconfig.plugin.json && rollup -c rollup.dts.config.mjs`）。

## 按改动风险分级验证

- **仅修改文档（`AGENTS.md`、`.agents/`、`docs/`、`README*.md`）**：
  - 核对文件列表、相对链接有效性、`git status --short`。
  - 若修改了 `docs/` 页面或 VitePress 配置，补充运行 `pnpm docs:build`。
- **局部 `plugin/` 逻辑或 bug 修复**：
  - 运行相关用例：`pnpm exec vitest run plugin/__tests__/<file>.test.ts`（或直接 `pnpm test`）。
  - 运行 `pnpm lint`。
  - 若涉及对外格式/样式规范调整，运行 `pnpm format:check`（限定范围时用 `pnpm exec prettier --check <files>`）。
- **公开 API、导出类型、`plugin/type.ts`、构建配置变更**：
  - 运行 `pnpm test`、`pnpm lint`、`pnpm build:plugin`。
  - 如需确认发布包 Demo 或文档站仍正常，按影响范围补跑 `pnpm build:demo` 或 `pnpm docs:build`。
- **仅修改 `src/` Demo**：
  - 运行 `pnpm lint` 与必要时的 `pnpm build:demo`。
- **真实浏览器交互验证**：
  - `jsdom` 无法完全覆盖真实浏览器布局、滚动穿透与 Element Plus 样式细节；涉及几何定位、固定 `height` 表格、多表 `z-index` 错层或容器切换时，说明手工验证路径（对应 `src/views/` 案例页）或明确标注未在真实浏览器中验证。

## 交付说明清单

最终回复至少包含：

- 改了什么。
- 为什么这么改。
- 做了哪些验证（列出实际执行的命令与结果）。
- 没有验证什么或还依赖哪些外部环境（如真实浏览器、Element Plus 多版本、OIDC 发布环境）。
