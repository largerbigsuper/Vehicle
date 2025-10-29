# Vehicle Web 项目

基于 React + TypeScript + Vite 构建的车辆信息管理系统前端项目。

## 技术栈

- **框架**: React 19.1.0
- **语言**: TypeScript
- **构建工具**: Vite 7.0.3
- **路由**: React Router DOM 7.6.3
- **样式**: Tailwind CSS 3.4.1
- **图标**: FontAwesome 6.4.0
- **图表**: Chart.js 4.5.0
- **代码规范**: ESLint

## 项目结构

```
src/
├── components/          # 公共组件
├── pages/              # 页面组件
│   ├── p-home/         # 首页
│   ├── p-brand/        # 品牌页面
│   ├── p-detail/       # 详情页面
│   ├── p-search_result/# 搜索结果
│   ├── p-compare/      # 车型对比
│   ├── p-database/     # 数据库
│   ├── p-news/         # 新闻资讯
│   ├── p-maintenance/  # 保养维修
│   ├── p-modification/ # 改装升级
│   ├── p-second_hand/  # 二手车
│   └── p-user_center/  # 用户中心
├── router/             # 路由配置
├── types/              # 类型定义
├── App.tsx            # 根组件
└── main.tsx           # 入口文件
```

## 开发环境搭建

### 环境要求

- Node.js >= 18.0.0
- npm >= 9.0.0 或 yarn >= 1.22.0

### 安装依赖

```bash
# 使用 npm
npm install

# 或使用 yarn
yarn install
```

## 开发调试

### 启动开发服务器

```bash
# 启动开发服务器（默认端口 5173）
npm run dev

# 或使用 yarn
yarn dev
```

开发服务器启动后，访问 http://localhost:5173 即可查看项目。

### 开发特性

- **热模块替换 (HMR)**: 代码修改后自动刷新页面
- **TypeScript 支持**: 实时类型检查
- **错误日志**: 浏览器错误会在终端显示
- **ESLint 检查**: 代码规范实时检查

### 代码检查

```bash
# 运行 ESLint 检查
npm run lint

# 自动修复可修复的问题
npm run lint -- --fix
```

### 调试技巧

1. **浏览器开发者工具**: 使用 Chrome DevTools 进行调试
2. **React Developer Tools**: 安装 React 浏览器扩展
3. **TypeScript 错误**: 在 IDE 中查看类型错误提示
4. **网络请求**: 在 Network 面板查看 API 请求

## 构建部署

### 生产构建

```bash
# 构建生产版本
npm run build

# 或使用 yarn
yarn build
```

构建完成后，生成的文件在 `dist/` 目录中。

### 本地预览

```bash
# 预览生产构建
npm run preview

# 或使用 yarn
yarn preview
```

### 部署方式

#### 1. 静态文件服务器部署

将 `dist/` 目录中的文件上传到任何静态文件服务器：

- **Nginx**: 配置静态文件服务
- **Apache**: 配置虚拟主机
- **CDN**: 上传到阿里云 OSS、腾讯云 COS 等

#### 2. Docker 部署

创建 `Dockerfile`：

```dockerfile
FROM nginx:alpine
COPY dist/ /usr/share/nginx/html/
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

构建和运行：

```bash
# 构建 Docker 镜像
docker build -t vehicle-web .

# 运行容器
docker run -p 80:80 vehicle-web
```

#### 3. Vercel 部署

```bash
# 安装 Vercel CLI
npm i -g vercel

# 部署
vercel --prod
```

#### 4. Netlify 部署

1. 连接 Git 仓库
2. 设置构建命令: `npm run build`
3. 设置发布目录: `dist`

### 环境变量配置

创建环境变量文件：

```bash
# .env.development (开发环境)
VITE_API_BASE_URL=http://localhost:3000/api
VITE_APP_TITLE=Vehicle Web Dev

# .env.production (生产环境)
VITE_API_BASE_URL=https://api.example.com
VITE_APP_TITLE=Vehicle Web
```

在代码中使用：

```typescript
const apiUrl = import.meta.env.VITE_API_BASE_URL;
```

## 常见问题

### 1. 端口被占用

```bash
# 指定其他端口启动
npm run dev -- --port 3000
```

### 2. 构建失败

```bash
# 清理缓存后重新构建
rm -rf node_modules dist
npm install
npm run build
```

### 3. 类型错误

```bash
# 检查 TypeScript 配置
npx tsc --noEmit
```

## 贡献指南

1. Fork 项目
2. 创建功能分支: `git checkout -b feature/new-feature`
3. 提交更改: `git commit -am 'Add new feature'`
4. 推送分支: `git push origin feature/new-feature`
5. 提交 Pull Request


