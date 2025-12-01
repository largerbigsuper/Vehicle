# 项目架构重构说明

## 重构后的目录结构

```
app/
├── core/                           # 核心功能模块
│   ├── auth/                      # 认证授权系统
│   │   ├── decorators.py          # 认证装饰器
│   │   ├── jwt_handler.py         # JWT处理器
│   │   ├── rbac.py               # 基于角色的访问控制
│   │   ├── session.py            # 会话管理
│   │   └── validators.py         # 认证验证器
│   ├── cache/                     # 缓存系统
│   │   ├── cache.py              # 缓存核心功能
│   │   └── optimizer.py          # 缓存优化器
│   ├── decorators/                # 通用装饰器
│   │   └── common.py             # 通用装饰器
│   ├── dependencies/              # 依赖注入
│   │   └── dependencies.py       # 依赖注入配置
│   ├── events/                    # 事件驱动系统
│   │   ├── bus.py                # 事件总线
│   │   ├── handlers.py           # 事件处理器
│   │   └── types.py              # 事件类型定义
│   ├── handlers/                  # 处理器模块
│   │   ├── exception_handler.py  # 异常处理器
│   │   └── response_wrapper.py   # 响应包装器
│   ├── health/                    # 健康检查
│   │   ├── checker.py            # 健康检查器
│   │   └── models.py             # 健康检查模型
│   ├── middleware/                # 中间件
│   │   └── auth.py               # 认证中间件
│   ├── validators/                # 业务验证器
│   │   ├── business.py           # 业务验证
│   │   └── rules.py              # 验证规则
│   ├── api_docs.py               # API文档配置
│   ├── exceptions.py             # 异常定义
│   ├── logging.py                # 日志系统
│   ├── performance_monitor.py    # 性能监控
│   ├── query_analyzer.py         # 查询分析器
│   ├── routes.py                 # 路由配置
│   ├── status_codes.py           # 状态码定义
│   └── versioning.py             # 版本管理
├── models/                        # 数据模型
├── repositories/                  # 数据访问层
├── routers/                       # 路由控制层
├── schemas/                       # 数据验证层
├── services/                      # 业务逻辑层
├── config.py                      # 配置文件
├── database.py                    # 数据库配置
└── main.py                        # 应用入口
```

## 重构内容

### 1. 缓存系统 (core/cache/)
- `cache.py`: 核心缓存功能
- `optimizer.py`: 缓存优化器

### 2. 中间件系统 (core/middleware/)
- `auth.py`: 认证中间件
- 统一管理所有中间件

### 3. 处理器系统 (core/handlers/)
- `exception_handler.py`: 全局异常处理
- `response_wrapper.py`: 响应包装和格式化

### 4. 依赖注入 (core/dependencies/)
- `dependencies.py`: 统一的依赖注入配置

### 5. 装饰器系统 (core/decorators/)
- `common.py`: 通用装饰器

## 优势

1. **模块化**: 功能相似的模块归类到同一目录
2. **可维护性**: 清晰的目录结构便于维护
3. **可扩展性**: 每个功能模块都有独立的命名空间
4. **一致性**: 统一的导入路径和模块组织

## 导入路径更新

重构后的导入路径示例：
```python
# 旧路径
from app.cache import cache_manager
from app.middleware import AuthMiddleware
from app.exception_handler import register_exception_handlers

# 新路径
from app.core.cache import cache_manager
from app.core.middleware import AuthMiddleware
from app.core.handlers.exception_handler import register_exception_handlers
```

## 注意事项

1. 所有相关的导入语句已经更新
2. `__init__.py` 文件已添加到新目录中
3. 保持了原有的功能不变，只是重新组织了结构
4. 删除了空的 `middleware/` 目录