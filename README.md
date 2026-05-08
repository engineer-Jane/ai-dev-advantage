# AI Component Forge · ai-dev-advantage

面向「AI 辅助前端开发」的 **开源示例应用**：用 **自然语言描述组件需求**，经由 **Mock 流式接口** 模拟打字输出 HTML，并在页面内完成 **代码预览**、**一键复制** 与 **iframe 沙盒预览**（Tailwind CDN + `iframe` `srcDoc`）。界面采用偏 SaaS 的深色渐变工作台布局，突出「从需求到可见 UI」的闭环效率。

> **重要说明：** **本 Demo 使用 Mock 数据模拟 AI 流式输出**（服务端根据关键词选取预设 HTML 模板，经 `ReadableStream` 逐字符推送以模仿打字）。**实际生产环境**可将 `src/app/api/generate/route.ts` 中的生成逻辑替换为 **OpenAI / Claude** 等真实 LLM API 调用；前端侧仍可沿用 **`fetch` + 流式读取响应体** 的接入方式，按需改为 SSE 或各家 SDK 的流式接口。

---

## 功能概览

| 模块 | 说明 |
|------|------|
| **首页工作台** | 大标题「AI Component Forge」、技术栈徽章、居中卡片式 Demo 区（发光边框与悬停微缩放）。 |
| **Demo 展示区** (`DemoArea`) | 输入需求文案 → **生成**：调用 `POST /api/generate`，左侧 **流式拼接** 展示返回字符串；传输结束后右侧 **自动注入沙盒** 渲染完整 HTML，避免半成品 DOM。 |
| **Mock 流式 API** | 不接入真实 LLM；根据 `prompt` 关键词（如 `button`、`card`、`dark mode`）从预设 **Tailwind HTML 模板** 中随机选一，通过 `ReadableStream` + `TextEncoder` **逐字符** 延迟推送，模拟打字感（速度可在路由常量中调整）。 |
| **API 运行时** | `/api/generate` 使用默认 **Node Runtime**，避免部分环境下 Edge 流式响应与客户端 `fetch` body 不兼容导致「点击生成无反应」。 |

---

## 技术栈

- **框架**：Next.js **14**（App Router）、React 18、TypeScript（strict）
- **样式**：Tailwind CSS **v4**（`@tailwindcss/postcss`）、CSS 变量主题、`tw-animate-css`
- **组件**：shadcn/ui（Base UI 风格，`class-variance-authority`、`tailwind-merge`、`cn()`）
- **字体**：Geist（`next/font/local`）

---

## 目录结构（核心）

```
src/
├── app/
│   ├── layout.tsx              # 根布局、全局字体与 dark 主题类
│   ├── page.tsx                # 落地页（渐变背景 + 居中 Demo）
│   ├── globals.css             # Tailwind v4 / 主题变量 / @source 扫描 src
│   └── api/generate/route.ts   # Mock 流式生成（Node）
├── components/
│   ├── demo-area.tsx           # 客户端核心：fetch 流、预览、沙盒、复制
│   └── ui/                     # shadcn 生成的 Button、Card、Badge 等
└── lib/utils.ts                # `cn()` 工具函数
```

---

## 本地运行

```bash
npm install
npm run dev
```

浏览器访问终端提示的地址（默认 [http://localhost:3010](http://localhost:3010)；脚本使用 `-p 3010`，若端口被占用则终端会显示实际端口）。

其他脚本：

```bash
npm run build   # 生产构建（含类型检查与 ESLint）
npm run start   # 启动生产服务器（需先 build）
npm run lint    # ESLint
```

---

## 环境变量

当前业务代码 **未读取** `process.env`。接入真实模型或网关时，可参考仓库根目录的 **`.env.local.example`**，复制为 `.env.local` 后填写。

---

## 部署（Vercel）

- 直连 Git 仓库导入即可；Mock API 无额外原生依赖，可按需改回 `runtime = "edge"`。
- `next.config.mjs` 保持默认空配置，无阻碍部署的自定义项。

---

## 常见问题

### Windows 下页面几乎无样式（像纯 HTML）

多与 Tailwind **内容扫描**、**PostCSS 是否生效** 或 **`.next` 缓存** 有关。`globals.css` 使用 **`@config`** 指向根目录 **`tailwind.config.mjs`**（与其中 **`content`** 一致），并辅以 **`@source`** 递归扫描 `src` 下 `*.ts` / `*.tsx`。PostCSS 使用项目根 **`postcss.config.js`**（Next 会优先查找该文件名）。

处理步骤：开发服务器默认固定为 **`http://localhost:3010`**（见 `package.json` 的 `dev` 脚本），避免 3000/3001 被其他进程占用时误开错 Tab。先删除 **`.next`** 或执行 **`npm run dev:clean`**，再 **Ctrl+F5**。

若 Network 里出现 **`/_next/static/chunks/main.js` 或 `layout.css` 为 404**，多为 **`.next` 与 Webpack 缓存不一致**；项目已在 `next.config.mjs` 的**开发环境**关闭 Webpack 持久缓存以降低该问题。请避免对 `next dev` **附加调试器**（易拖慢写盘、放大竞态），并确认没有多个 `next dev` 同时跑。

仍异常时：在 Network 中确认 `_next/static/css/app/layout.css` 为 **200** 且体积约 **数十 KB 以上**（非空壳）。

### 沙盒内 Tailwind 类不生效

iframe 内通过 **Tailwind CDN**（`cdn.tailwindcss.com`）编译类名；需联网加载该脚本。Mock 返回的 HTML 为静态片段，生产环境应对模型输出做校验或消毒。

---

## 许可证与致谢

- Next.js、Tailwind CSS、shadcn/ui 等遵循各自开源许可。
- 本项目默认脚手架源自 `create-next-app`，并在此基础上扩展为 AI 组件生成工作台。
