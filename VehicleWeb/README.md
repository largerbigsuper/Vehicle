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

## 🎨 全局UI组件规范

### 导航栏 (Navigation)

**组件位置**: `src/components/Navigation.tsx`

**使用规范**:
- 所有页面（除登录页）必须使用Layout组件包裹，自动包含导航栏
- 导航栏会自动处理登录状态显示
- 登录用户显示用户菜单，未登录显示登录按钮

```tsx
// 页面组件标准结构
const MyPage: React.FC = () => {
  return (
    <Layout>
      {/* 页面内容 */}
    </Layout>
  );
};
```

### 确认提示 (ConfirmDialog)

**组件位置**: `src/components/ConfirmDialog.tsx`  
**Hook位置**: `src/hooks/useConfirm.ts`

**使用规范**:
- 所有删除操作必须使用ConfirmDialog，禁用原生confirm()
- 支持三种类型：danger（删除）、warning（警告）、info（信息）
- 使用Promise-based API，支持async/await

```tsx
// 标准使用方式
const { confirmState, confirm } = useConfirm();

const handleDelete = async () => {
  const confirmed = await confirm({
    title: '删除确认',
    message: '确定要删除吗？此操作不可恢复。',
    confirmText: '删除',
    cancelText: '取消',
    type: 'danger'
  });
  
  if (confirmed) {
    // 执行删除操作
  }
};

// 在JSX中添加
<ConfirmDialog {...confirmState} />
```

### 操作结果提示 (Toast)

**组件位置**: `src/components/Toast.tsx`  
**Hook位置**: `src/hooks/useToast.ts`

**使用规范**:
- 所有操作反馈必须使用Toast，禁用alert()
- 成功提示使用绿色，带🎉表情符号
- 错误提示使用红色
- 自动3秒消失，右上角显示

```tsx
// 标准使用方式
const { toast, showToast, hideToast } = useToast();

// 成功提示
showToast('🎉 操作成功', 'success');

// 错误提示
showToast('操作失败，请重试', 'error');

// 在JSX中添加
<Toast {...toast} onClose={hideToast} />
```

### 富文本编辑器 (RichTextEditor)

**组件位置**: `src/components/RichTextEditor.tsx`

**使用规范**:
- 用于需要富文本编辑的场景（如品牌描述、文章内容）
- 支持基本格式化：粗体、斜体、下划线、列表、对齐
- 显示时使用dangerouslySetInnerHTML渲染HTML内容

```tsx
// 编辑时使用
<RichTextEditor
  value={description}
  onChange={setDescription}
  placeholder="请输入描述..."
/>

// 显示时使用
<div 
  className="prose prose-sm max-w-none"
  dangerouslySetInnerHTML={{ __html: description }}
/>
```

## 🏠 全局布局规范

### 布局结构说明

本项目采用两种布局模式：

#### 1. Layout组件模式（推荐）
适用于需要导航栏的页面（如用户中心、设置页面等）：

```tsx
import Layout from '../components/Layout';
import Toast from '../components/Toast';
import ConfirmDialog from '../components/ConfirmDialog';
import { useToast } from '../hooks/useToast';
import { useConfirm } from '../hooks/useConfirm';

const MyPage: React.FC = () => {
  const { toast, showToast, hideToast } = useToast();
  const { confirmState, confirm } = useConfirm();
  
  return (
    <Layout>
      {/* 页面内容直接放在这里，Layout会提供容器和内边距 */}
      <div className="bg-gradient-to-r...">页面头部</div>
      <section>工具栏</section>
      <section>内容区域</section>
      
      {/* 必需的全局组件 */}
      <ConfirmDialog {...confirmState} />
      <Toast {...toast} onClose={hideToast} />
    </Layout>
  );
};
```

#### 2. 独立布局模式
适用于不需要导航栏的页面（如登录页、主要内容页面等）：

```tsx
import Toast from '../components/Toast';
import ConfirmDialog from '../components/ConfirmDialog';
import { useToast } from '../hooks/useToast';
import { useConfirm } from '../hooks/useConfirm';

const MyPage: React.FC = () => {
  const { toast, showToast, hideToast } = useToast();
  const { confirmState, confirm } = useConfirm();
  
  return (
    <div className="min-h-screen bg-gray-50">
      {/* 主内容区 */}
      <div className="p-6">
        {/* 页面头部 */}
        <div className="bg-gradient-to-r from-purple-600 to-pink-600 rounded-2xl p-8 mb-8 text-white">
          <h1 className="text-4xl font-bold mb-3">页面标题</h1>
          <p className="text-lg">页面描述</p>
        </div>

        {/* 工具栏区域 */}
        <section className="bg-white rounded-xl shadow-card p-6 mb-6 animate-slide-up">
          {/* 搜索、筛选等工具 */}
        </section>

        {/* 内容展示区域 */}
        <section className="mb-8 animate-slide-up">
          {/* 主要内容 */}
        </section>

        {/* 分页区域 */}
        <section className="flex items-center justify-between bg-white rounded-xl shadow-card p-6 animate-slide-up">
          {/* 分页组件 */}
        </section>
      </div>
      
      {/* 必需的全局组件 */}
      <ConfirmDialog {...confirmState} />
      <Toast {...toast} onClose={hideToast} />
    </div>
  );
};
```

### 布局选择指南

- **使用Layout组件**：用户中心、设置页面、管理后台等需要导航栏的页面
- **使用独立布局**：登录页、主要内容页面（新车资讯、改装知识、维护指南等）

### 布局组件说明

#### Layout组件特性
- 自动包含导航栏（Navigation组件）
- 提供响应式侧边栏支持
- 自动处理页面内边距（`p-6`）
- 支持全局搜索功能

#### 独立布局特性
- 全屏幕展示，无导航栏干扰
- 手动控制内边距和间距
- 适合内容展示类页面

## 📋 开发规范

### 页面开发标准流程

1. **页面结构**:
   ```tsx
   import Layout from '../components/Layout';
   import Toast from '../components/Toast';
   import ConfirmDialog from '../components/ConfirmDialog';
   import { useToast } from '../hooks/useToast';
   import { useConfirm } from '../hooks/useConfirm';
   
   const MyPage: React.FC = () => {
     const { toast, showToast, hideToast } = useToast();
     const { confirmState, confirm } = useConfirm();
     
     return (
       <Layout>
         {/* 页面内容 */}
         
         {/* 必需的全局组件 */}
         <ConfirmDialog {...confirmState} />
         <Toast {...toast} onClose={hideToast} />
       </Layout>
     );
   };
   ```

2. **API请求处理**:
   ```tsx
   try {
     const result = await apiRequest('/api/endpoint');
     showToast('🎉 操作成功', 'success');
   } catch (error: any) {
     showToast(error.message || '操作失败', 'error');
   }
   ```

3. **删除操作处理**:
   ```tsx
   const handleDelete = async (id: string, name: string) => {
     const confirmed = await confirm({
       title: '删除确认',
       message: `确定要删除"${name}"吗？此操作不可恢复。`,
       confirmText: '删除',
       type: 'danger'
     });
     
     if (!confirmed) return;
     
     try {
       await apiRequest(`/api/items/${id}`, { method: 'DELETE' });
       showToast('🎉 删除成功', 'success');
       // 刷新列表
     } catch (error: any) {
       showToast(error.message || '删除失败', 'error');
     }
   };
   ```

### 强制性规范

❌ **禁止使用**:
- `alert()` - 使用Toast替代
- `confirm()` - 使用ConfirmDialog替代
- 直接在页面中写导航栏 - 根据页面类型选择合适的布局模式
- 在Layout组件内部再次创建容器包装 - Layout已提供容器

✅ **必须使用**:
- 根据页面类型选择正确的布局模式（Layout组件 vs 独立布局）
- Toast组件处理所有操作反馈
- ConfirmDialog组件处理所有确认操作
- 成功提示必须带🎉表情符号
- 独立布局必须使用标准结构：`min-h-screen bg-gray-50` + `p-6` 容器

### 样式规范

- 使用Tailwind CSS类名
- 动画样式已定义在`src/styles/animations.css`
- 主色调：primary（紫色）、secondary（粉色）
- 圆角：`rounded-xl`（12px）
- 阴影：`shadow-card`、`shadow-card-hover`

## 贡献指南

1. Fork 项目
2. 创建功能分支: `git checkout -b feature/new-feature`
3. **遵循上述UI组件规范开发**
4. 提交更改: `git commit -am 'Add new feature'`
5. 推送分支: `git push origin feature/new-feature`
6. 提交 Pull Request

### Code Review检查点

- [ ] 是否选择了正确的布局模式（Layout组件 vs 独立布局）
- [ ] 独立布局是否使用标准结构（`min-h-screen bg-gray-50` + `p-6`）
- [ ] 是否正确使用Toast替代alert
- [ ] 是否正确使用ConfirmDialog替代confirm
- [ ] 成功提示是否包含🎉表情符号
- [ ] 是否遵循Tailwind CSS规范
- [ ] 页面结构是否包含：页面头部、工具栏、内容区域、分页区域


