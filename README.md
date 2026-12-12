<a name="绿洲慧写-oasis-writing-前端"></a>

# 绿洲慧写 · 在线工作台前端

从侧栏选择工作区，在中间查看材料和文稿，利用对话面板继续核对问题。这里是网页前端的源码和开发说明。

**[进入在线工作台](https://app.oasisintwrite.com/)** · [查看版本记录](public/help/release-notes.md) · [免登录试写交底](https://github.com/Tina-patentpro/oasis-patent-skills/blob/main/docs/inventor-handoff.md)

在线服务请以实际页面显示的功能、账户权限和费用为准。处理技术材料前先确认使用权限和资料去向。仓库源码与在线部署版本可能不同。

## 开发从哪里开始？

- **页面与导航**　[应用入口](src/app/) · [页面](src/pages/) · [通用组件](src/components/)
- **工作区**　[核心业务模块](src/modules/workspace/) · [状态管理](src/stores/) · [接口层](src/api/)
- **开发约定**　[项目依赖和脚本](package.json) · [贡献说明](CONTRIBUTING.md)

## 复用前先核对范围

仓库根目录有 [Apache-2.0 许可](LICENSE)和 [NOTICE](NOTICE)。[包配置](package.json)同时标有 `private: true` 和 `UNLICENSED`。请区分仓库源码、构建产物与第三方素材，分发前向维护者确认具体适用范围。

<a name="快速开始"></a><a name="环境变量"></a><a name="环境要求"></a>

## 在本地启动

准备 Node.js [20.19.0](.nvmrc) 和 npm。在仓库根目录创建本地配置，若已有配置请保留。检查[示例文件](.env.example)，只指向获准的开发环境。

```bash
npm ci
# 未创建本地配置时再复制
cp -n .env.example .env.development
```

填写 `VITE_API_BASE_URL`，检查客户端标识 `VITE_CLIENT_APP` 和模拟数据选项 `VITE_ENABLE_MOCK`。前端配置中请勿放入私钥。检查完成后启动开发服务器。

```bash
npm run dev
```

本地预览生产构建时依次运行 `npm run build` 和 `npm run preview`。开发和构建命令会先同步版本说明。

<a name="技术栈以-packagejson-为准"></a>

<details>
<summary><strong>技术栈和源码目录</strong></summary>

- **框架**　 React 19 + TypeScript 5
- **构建**　 Vite 7
- **路由**　 React Router DOM 7
- **状态管理**　 Zustand 5
- **动画**　 Framer Motion
- **样式**　 Tailwind CSS
- **内容渲染**　 React Markdown、KaTeX、Mermaid
- **监控**　 Sentry、Web Vitals
- **测试**　 Jest、React Testing Library、Playwright
- **代码规范**　 ESLint + Prettier
- **Git Hooks**　 Husky + lint-staged

## 项目结构

```
src/
├── api/          # API 服务层（SDK、客户端、错误处理）
├── app/          # 应用入口、路由、Provider
├── components/   # 通用 UI 组件
├── config/       # 配置（安全策略、环境变量）
├── constants/    # 常量和应用元信息
├── hooks/        # 自定义 Hooks
├── modules/      # 业务模块（workspace 为核心模块）
├── monitoring/   # Sentry、Web Vitals、业务指标
├── pages/        # 页面级入口
├── stores/       # Zustand 全局状态
├── styles/       # 全局样式
├── types/        # TypeScript 类型定义
├── utils/        # 工具函数
├── workers/      # Web Worker
└── __tests__/    # 跨模块测试与测试初始化
```

</details>

<a name="开发命令"></a>

<details>
<summary><strong>开发、检查和测试命令</strong></summary>

| 命令                       | 说明                                   |
| -------------------------- | -------------------------------------- |
| `npm run dev`              | 启动开发服务器（会先同步版本更新说明） |
| `npm run build`            | 生产构建（会先同步版本更新说明）       |
| `npm run build:verify`     | 生产构建 + 包体积检查                  |
| `npm run type-check`       | TypeScript 类型检查                    |
| `npm run lint`             | ESLint 代码检查                        |
| `npm run format`           | Prettier 格式化 `src` 和 `docs`        |
| `npm test`                 | 运行 Jest 测试                         |
| `npm run test:unit`        | 运行单元测试                           |
| `npm run test:integration` | 运行集成测试                           |
| `npm run test:e2e`         | 运行 Playwright 端到端测试             |
| `npm run test:coverage`    | 输出测试覆盖率                         |
| `npm run test:ci`          | CI 模式 Jest 测试                      |
| `npm run api:validate:ci`  | API 契约 CI 校验                       |
| `npm run api:validate`     | API 契约校验并更新趋势                 |
| `npm run security:scan`    | 全量敏感信息扫描                       |
| `npm run deps:check`       | 检查依赖声明                           |
| `npm run audit:prod:ci`    | 生产依赖高危审计                       |
| `npm run scripts:test`     | 运行脚本测试                           |
| `npm run analyze`          | 构建产物分析                           |

</details>

<details>
<summary><strong>维护版本记录</strong></summary>

将用户可读的更新写入 [docs/CHANGELOG.md](docs/CHANGELOG.md)，再运行 `npm run changelog:sync` 同步到 [public/help/release-notes.md](public/help/release-notes.md)。使用 `npm run changelog:check` 核对两份记录。

</details>

---

[绿洲慧写主页](https://github.com/Tina-patentpro) · [发明人练习](https://github.com/Tina-patentpro/oasis-patent-skills/blob/main/docs/inventor-handoff.md) · [反馈问题](https://github.com/Tina-patentpro/oasis-frontend/issues) · [许可](LICENSE) · [NOTICE](NOTICE)

公开反馈请只用虚构材料。不要上传未公开发明、客户文件、凭据或含个人信息的日志。
