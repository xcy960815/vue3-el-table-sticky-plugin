# Git 贡献与合并规则

本文件约束 AI 和开发者在本仓库中的提交身份、commit message、分支合并方式、本地钩子与推送通道。

提交、推送、合并及改写历史仅在用户明确授权后执行；**授权提交不等于授权推送、合并或打 tag**。

## 分支与 PR 合并

- 本仓库默认分支为 `master`。
- 后续分支合入 `master` 统一使用 **Merge commit**，保留源分支原始提交与合并节点。
- GitHub PR 选择 **Create a merge commit / Merge pull request**（CLI 使用 `gh pr merge --merge`），不使用 Squash and merge 或 Rebase and merge。
- 本地合并使用 `git merge --no-ff <分支名>`。

## 固定提交身份

本仓库提交身份统一使用：

```text
xcy960815 <18763006837@163.com>
```

执行已授权提交前核查：

```bash
git config user.name
git config user.email
git var GIT_AUTHOR_IDENT
git var GIT_COMMITTER_IDENT
```

若发现非上述身份（如本机默认账号或临时账号），修正本仓库配置：

```bash
git config user.name xcy960815
git config user.email 18763006837@163.com
```

## 禁止 AI 协作者尾注

commit 只能归属于维护者本人。严禁在 commit message 中加入任何 AI 协作者、生成器或工具尾注，包括但不限于：

- `Co-Authored-By`
- `Generated with`
- `noreply@anthropic.com`
- `cursoragent@cursor.com`

推送前若涉及 AI 协作，可检查即将推送的提交：

```bash
git log origin/master..HEAD --format='%an <%ae>%n%cn <%ce>%n%B' \
  | rg -n 'Claude|claude|anthropic|Cursor|cursoragent|Co-Authored-By|Co-authored-by|Generated with'
```

无输出后再推送。

## 本地 Husky 钩子与提交流程

- `core.hooksPath` 指向 `.husky/_`（Husky v9）。
- `.husky/pre-commit`：执行 `pnpm lint-staged`（规则见 `.lintstagedrc.json`：`*.{js,mjs,ts,vue}` 跑 `eslint --fix` 与 `prettier --write`；`*.{json,md,css,less,html,yml,yaml}` 跑 `prettier --write`）。
- `.husky/commit-msg`：执行 `pnpm commitlint --edit "$1"`（规则见 `commitlint.config.cjs`，继承 `@commitlint/config-conventional`）。
- 提交时确保环境 `PATH` 包含 `pnpm` / `node` 所在目录（如 `/opt/homebrew/bin:/usr/local/bin:$PATH`）。
- 不要擅自修改或绕过 `.husky/` 钩子。

## 推送通道与网络回退

- 本仓库当前 `origin` 使用 HTTPS：`https://github.com/xcy960815/vue3-el-table-sticky-plugin.git`。
- 常规推送：`git push origin HEAD`（或在 `master` 上 `git push origin master`）。
- 若 HTTPS 出现 HTTP/2 framing、握手重置或超时错误，临时回退 HTTP/1.1 重试：

```bash
git -c http.version=HTTP/1.1 push origin HEAD
```

- 若本机改为 SSH 远端且 22 端口被代理拦截，可临时走 GitHub 官方 SSH over 443（`ssh.github.com:443`）：

```bash
GIT_SSH_COMMAND="ssh -o BatchMode=yes -o ConnectTimeout=10 -o StrictHostKeyChecking=accept-new -o HostName=ssh.github.com -o Port=443" git push origin HEAD
```

## 发布与 Tag 约束

- `.github/workflows/npm-publish.yml` 监听 `v*.*.*` tag，并通过 **OIDC trusted publishing** 执行 `npm publish --provenance`。
- 打 tag 或触发发布前须先经用户明确确认，并确保 tag 版本与 `package.json` 的 `version` 完全一致。
