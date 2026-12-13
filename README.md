# dev.tealun.com

Tealun 摆渡人的独立产品、工具与 AI 技能作品集。静态站点，无运行时依赖；沿用 Cloudflare Pages / 自有服务器的静态部署方式。

- `content/site.json`：个人介绍、作品资料、方法和联系方式，作品分为产品、工具及技能。
- `build.mjs`：无依赖生成语义化 HTML；自动统计作品数，校验分组与链接。
- `src/styles.css`：深浅双主题、原生明暗开关、分段产品叙事、响应式布局和键盘焦点样式。
- `src/ambient.js`：正倒 T 形互锁拼图、速度场传输与扩散的动态光阵、指针拖尾；触屏不追踪指针、遵循减少动态效果、后台停止动画。无第三方资源、无数据采集。
- `src/copper-*.png`：本地铜片基底帧，无 JavaScript 时仍显示，并可使用 CSS 渐变切换；生成脚本为 scripts/make-copper-fallback.py。
- `scripts/project-demos.mjs`：为每个项目生成原创 SVG 流程演示，覆盖七天精读、日程协作、测量操作等，不复用单一图标。
- `src/project-demos.js`：按视口、后台状态与减少动态效果偏好暂停演示；不添加第三方依赖。
- `src/flow.js`：保存主题偏好并在离屏时暂停流程图。四路输入和三路输出由 build.mjs 生成原生 SVG 与 CSS 动画，无需脚本执行。
- `src/_headers`：Cloudflare 安全响应头，仅允许同源脚本与样式。

## 本地预览与部署

```bash
node build.mjs
```

生成 `dist/` 后，通过本地 HTTP 服务器查看；部署时将完整 `dist/` 上传到现有站点根目录。自有 Nginx 服务器须同步同源脚本 CSP，不能继续使用旧版 `script-src 'none'`。像素字形由原创字体文件本地提供（生成脚本 scripts/make-pixel-font.py 可选运行）；不需要外部字体、API 或运行时依赖。

### GitHub Actions 自动部署

每次推送提交都会触发 GitHub Actions，构建 `dist/` 并运行冒烟测试。`main` 的最新提交通过检查后，工作流通过 SSH 将 `dist/` 的内容同步到服务器指定目录。同步会覆盖同名文件并保留服务器上的其他文件。

在仓库的 **Settings → Secrets and variables → Actions** 中添加以下配置。

| 类型 | 名称 | 值 |
| --- | --- | --- |
| Variable | `DEPLOY_HOST` | 服务器域名或 IP |
| Variable | `DEPLOY_USER` | SSH 部署账号 |
| Variable | `DEPLOY_PORT` | SSH 端口，默认 `22` |
| Variable | `DEPLOY_PATH` | 站点目录的绝对路径，例如 `/var/www/dev.tealun.com` |
| Secret | `DEPLOY_SSH_KEY` | 部署账号使用的无密码 SSH 私钥全文 |

表中的 Variables 也可以放在 Secrets 中。两处都设置时优先使用 Variables。

服务器需要提供 Bash 和 `tar`。将部署公钥加入部署账号的 `~/.ssh/authorized_keys`，并让该账号可写目标目录。

### 推送前检查

本地安装 Node.js（CI 使用 24），然后在每个克隆中启用 Git 钩子。

```bash
git config --local core.hooksPath .githooks
```

`git push` 传输提交前，钩子会在临时目录构建实际要推送的提交并运行 `node tests/smoke.mjs`，检查失败会阻止推送。GitHub 收到推送后运行云端工作流。

## 作品字段

`name`、`group`（products / tools / skills）、`status`、`what` 为必需字段；`subtitle`、`links`、`featured`、`visual`、`highlight`、`code` 为可选字段。每项作品还须提供 `demo`：`kind` 对应图解模板，`zh` / `en` 分别保存 `labels` 与无障碍 `summary`。演示文案与说明仍以 `content/site.json` 为唯一来源；图解是流程示意，不是产品实录，也不新增产品能力承诺。上线状态仅在有可靠依据时标记；私有项目不提供私有仓库入口。更新作品资料后同步 `dataAsOf`。

### 流程演示验证

`node build.mjs && node tests/smoke.mjs` 同时检查全部项目的双语图解、七天阅读节点、Tiko.day 三种内容、文案转义，以及离屏、后台和减少动态效果的暂停/恢复逻辑。无 JavaScript 时保留完整图解；减少动态效果时显示静态完成态。手机窄屏的小项目卡片使用单列，保证流程图可读。
