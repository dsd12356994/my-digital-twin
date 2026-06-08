# Kevin LIU · 数字孪生人

基于简历定制的 AI 数字孪生聊天网页，部署在 Vercel 上，通过 Serverless Function 安全调用 DeepSeek API。

## 项目结构

```
my-digital-twin/
├── index.html      # 前端聊天界面
├── style.css       # 样式表
├── script.js       # 前端逻辑（调用 /api/chat）
├── api/
│   └── chat.js     # Vercel Serverless 后端函数
└── README.md
```

## 本地测试

直接双击 `index.html` 只能看到界面，**无法调用 API**（浏览器会报 CORS 或 404 错误）。需要启动 Vercel 本地开发服务器：

### 1. 安装 Vercel CLI

```bash
npm i -g vercel
```

### 2. 设置环境变量

在项目根目录创建 `.env` 文件（已被 `.gitignore` 忽略，不会提交到 Git）：

```
DEEPSEEK_API_KEY=sk-你的DeepSeek密钥
```

### 3. 启动本地服务

```bash
cd my-digital-twin
vercel dev
```

浏览器访问 `http://localhost:3000` 即可测试。

## 部署到 Vercel

### 1. 推送到 GitHub

```bash
git init
git add .
git commit -m "first commit"
git branch -M main
git remote add origin https://github.com/你的用户名/my-digital-twin.git
git push -u origin main
```

### 2. 在 Vercel 导入项目

1. 登录 [Vercel](https://vercel.com)，使用 GitHub 账号
2. 点击 **Add New → Project**，导入仓库
3. 无需修改构建配置，直接点击 **Deploy**

### 3. 配置环境变量

1. 进入项目 **Settings → Environment Variables**
2. 添加变量：
   - **Name**: `DEEPSEEK_API_KEY`
   - **Value**: 你的 DeepSeek API Key（从 [DeepSeek 平台](https://platform.deepseek.com/) 获取）
3. 在 **Deployments** 页面点击 **Redeploy** 使环境变量生效

### 4. 访问

部署成功后，Vercel 会提供一个 `*.vercel.app` 域名，打开即可与数字孪生人对话。

## 修改人设

编辑 `api/chat.js` 中的 `SYSTEM_PROMPT` 常量，提交并重新部署即可更新数字孪生人的性格与知识范围。

## 安全说明

- API Key 仅存储在 Vercel 环境变量中，**不要**写在前端代码里
- 不要将 `.env` 文件或含 API Key 的内容提交到 GitHub
