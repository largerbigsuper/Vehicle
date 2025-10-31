# VehicleApi 技术说明文档

## 1. 整体技术架构

### 1.1 架构概览

VehicleApi采用现代化的分层架构设计，结合依赖注入和事件驱动模式，构建高性能、可扩展的企业级API系统。

```
┌─────────────────────────────────────────────────────────────┐
│                    Client Layer                             │
│  Web App │ Mobile App │ Third-party │ Admin Dashboard      │
└─────────────────────────────────────────────────────────────┘
                              │
┌─────────────────────────────────────────────────────────────┐
│                   API Gateway Layer                        │
│  Rate Limiting │ Authentication │ CORS │ Request Logging   │
└─────────────────────────────────────────────────────────────┘
                              │
┌─────────────────────────────────────────────────────────────┐
│                   Router Layer                             │
│  FastAPI Routers │ Request Validation │ Response Formatting│
└─────────────────────────────────────────────────────────────┘
                              │
┌─────────────────────────────────────────────────────────────┐
│                   Service Layer                            │
│  Business Logic │ Transaction Management │ Event Publishing│
└─────────────────────────────────────────────────────────────┘
                              │
┌─────────────────────────────────────────────────────────────┐
│                  Repository Layer                          │
│  Data Access │ Query Optimization │ Cache Management      │
└─────────────────────────────────────────────────────────────┘
                              │
┌─────────────────────────────────────────────────────────────┐
│                   Data Layer                               │
│     MySQL 8.0+     │     Redis 7+     │   File Storage    │
└─────────────────────────────────────────────────────────────┘

                    Cross-Cutting Concerns
┌─────────────────────────────────────────────────────────────┐
│  Logging │ Monitoring │ Security │ Caching │ Event Bus     │
└─────────────────────────────────────────────────────────────┘
```

### 1.2 核心组件

#### 1.2.1 依赖注入容器 (DI Container)
- **生命周期管理**: Singleton、Transient、Scoped
- **自动装配**: 基于类型的依赖解析
- **FastAPI集成**: 无缝集成到FastAPI依赖系统

#### 1.2.2 事件驱动系统 (Event Bus)
- **事件类型**: Domain Events、Integration Events、System Events
- **异步处理**: 支持同步和异步事件处理
- **解耦设计**: 业务逻辑通过事件解耦

#### 1.2.3 RBAC权限系统
- **三层权限模型**: 用户-角色-权限
- **JWT双Token**: Access Token + Refresh Token
- **细粒度控制**: 资源级权限控制

## 2. 设计模式

### 2.1 Repository Pattern (仓储模式)
```python
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

class BaseRepository[T]:
    def __init__(self, db: AsyncSession, model: Type[T]):
        self.db = db
        self.model = model
    
    async def create(self, obj: T) -> T:
        self.db.add(obj)
        await self.db.commit()
        await self.db.refresh(obj)
        return obj
    
    async def get_by_id(self, id: int) -> Optional[T]:
        result = await self.db.execute(
            select(self.model).where(self.model.id == id)
        )
        return result.scalar_one_or_none()
```

### 2.2 Service Pattern (服务模式)
```python
from sqlalchemy.ext.asyncio import AsyncSession

@injectable(ServiceLifetime.SCOPED)
class VehicleService(BusinessService[Vehicle]):
    def __init__(self, db: AsyncSession, event_bus: EventBus):
        super().__init__(db)
        self._repository = VehicleRepository(db)
        self._event_bus = event_bus
    
    async def create_vehicle(self, data: VehicleCreate) -> Vehicle:
        vehicle = await self._repository.create(Vehicle(**data.dict()))
        await self._event_bus.publish(VehicleCreatedEvent(vehicle.id))
        return vehicle
```

### 2.3 Factory Pattern (工厂模式)
```python
class ServiceFactory:
    @staticmethod
    def create_service(service_type: Type[T], container: DIContainer) -> T:
        return container.resolve(service_type)
```

### 2.4 Observer Pattern (观察者模式)
```python
import asyncio

class EventBus:
    def __init__(self):
        self._handlers: Dict[Type[Event], List[EventHandler]] = {}
    
    def subscribe(self, event_type: Type[Event], handler: EventHandler):
        if event_type not in self._handlers:
            self._handlers[event_type] = []
        self._handlers[event_type].append(handler)
    
    async def publish(self, event: Event):
        handlers = self._handlers.get(type(event), [])
        tasks = []
        for handler in handlers:
            if asyncio.iscoroutinefunction(handler.handle):
                tasks.append(handler.handle(event))
            else:
                handler.handle(event)
        
        if tasks:
            await asyncio.gather(*tasks)
```

### 2.5 Strategy Pattern (策略模式)
```python
from abc import ABC, abstractmethod

class SearchStrategy(ABC):
    @abstractmethod
    async def search(self, query: str) -> List[Vehicle]:
        pass

class ElasticSearchStrategy(SearchStrategy):
    async def search(self, query: str) -> List[Vehicle]:
        # Elasticsearch async implementation
        pass

class DatabaseSearchStrategy(SearchStrategy):
    def __init__(self, db: AsyncSession):
        self.db = db
    
    async def search(self, query: str) -> List[Vehicle]:
        result = await self.db.execute(
            select(Vehicle).where(Vehicle.name.contains(query))
        )
        return result.scalars().all()
```

## 3. 技术选型

### 3.1 核心技术栈

| 组件 | 技术选型 | 版本 | 选择理由 |
|------|----------|------|----------|
| Web框架 | FastAPI | 0.104+ | 高性能异步框架，自动API文档生成 |
| ORM | SQLAlchemy | 2.0+ | 成熟的Python ORM，支持异步操作 |
| 数据库 | MySQL | 8.0+ | 企业级关系数据库，ACID特性 |
| 缓存 | Redis | 7+ | 高性能内存数据库，支持多种数据结构 |
| 认证 | JWT | - | 无状态认证，支持分布式部署 |
| 容器化 | Docker | 20+ | 标准化部署，环境一致性 |
| 数据迁移 | Alembic | 1.8+ | SQLAlchemy官方迁移工具 |
| 异步任务 | Celery | 5.3+ | 分布式任务队列 |
| 消息队列 | RabbitMQ | 3.11+ | 可靠的消息传递 |
| 监控 | Prometheus | 2.40+ | 时序数据库，监控告警 |

### 3.2 开发工具

| 工具类型 | 技术选型 | 用途 |
|----------|----------|------|
| 代码格式化 | Black | Python代码格式化 |
| 代码检查 | Flake8, mypy | 代码质量检查，类型检查 |
| 测试框架 | pytest | 单元测试，集成测试 |
| API测试 | httpx | 异步HTTP客户端测试 |
| 文档生成 | Sphinx | 项目文档生成 |
| 版本控制 | Git | 代码版本管理 |

## 4. 开发规范

### 4.1 模块定义规范

#### 4.1.1 目录结构规范
```
app/
├── core/                    # 核心模块
│   ├── auth/               # 认证授权
│   ├── di/                 # 依赖注入
│   ├── events/             # 事件系统
│   ├── validators/         # 验证器
│   ├── cache.py           # 缓存管理
│   ├── exceptions.py      # 异常定义
│   └── logging.py         # 日志配置
├── models/                 # 数据模型
├── schemas/                # 数据验证
├── repositories/           # 数据访问
├── services/               # 业务逻辑
├── routers/                # 路由控制
├── middleware/             # 中间件
├── utils/                  # 工具函数
├── tests/                  # 测试代码
└── main.py                # 应用入口
```

#### 4.1.2 模块命名规范
- **文件命名**: 使用小写字母和下划线 (`user_service.py`)
- **类命名**: 使用帕斯卡命名法 (`UserService`)
- **函数命名**: 使用小写字母和下划线 (`get_user_by_id`)
- **常量命名**: 使用大写字母和下划线 (`MAX_RETRY_COUNT`)

#### 4.1.3 导入规范
```python
# 标准库导入
import os
import sys
from datetime import datetime
from typing import List, Optional

# 第三方库导入
from fastapi import FastAPI, Depends
from sqlalchemy.orm import Session
from pydantic import BaseModel

# 本地导入
from app.core.di import inject_service
from app.models.user import User
from app.schemas.user import UserCreate, UserResponse
```

### 4.2 代码规范

#### 4.2.1 类型提示规范
```python
from typing import List, Optional, Dict, Any, Union
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

async def get_users(
    db: AsyncSession,
    skip: int = 0,
    limit: int = 100,
    filters: Optional[Dict[str, Any]] = None
) -> List[User]:
    """获取用户列表"""
    query = select(User)
    if filters:
        for key, value in filters.items():
            query = query.where(getattr(User, key) == value)
    
    result = await db.execute(query.offset(skip).limit(limit))
    return result.scalars().all()
```

#### 4.2.2 异常处理规范
```python
from app.core.exceptions import BusinessException, ValidationException
from sqlalchemy.exc import SQLAlchemyError

class UserService:
    def __init__(self, db: AsyncSession):
        self.db = db
    
    async def create_user(self, data: UserCreate) -> User:
        try:
            # 业务逻辑
            if await self.email_exists(data.email):
                raise ValidationException("邮箱已存在")
            
            user = User(**data.dict())
            self.db.add(user)
            await self.db.commit()
            await self.db.refresh(user)
            return user
            
        except SQLAlchemyError as e:
            await self.db.rollback()
            raise BusinessException(f"创建用户失败: {str(e)}")
```

#### 4.2.3 日志记录规范
```python
import logging
from app.core.logging import get_logger
from sqlalchemy.ext.asyncio import AsyncSession

logger = get_logger(__name__)

class UserService:
    def __init__(self, db: AsyncSession):
        self.db = db
    
    async def create_user(self, data: UserCreate) -> User:
        logger.info(f"开始创建用户: {data.email}")
        
        try:
            user = User(**data.dict())
            self.db.add(user)
            await self.db.commit()
            await self.db.refresh(user)
            
            logger.info(f"用户创建成功: {user.id}")
            return user
            
        except Exception as e:
            logger.error(f"用户创建失败: {str(e)}", exc_info=True)
            raise
```

### 4.3 表设计规范

#### 4.3.1 命名规范
- **表名**: 使用复数形式，小写字母和下划线 (`users`, `vehicle_models`)
- **字段名**: 使用小写字母和下划线 (`created_at`, `user_id`)
- **索引名**: `idx_表名_字段名` (`idx_users_email`)
- **外键名**: `fk_表名_字段名` (`fk_vehicles_brand_id`)

#### 4.3.2 字段设计规范
```sql
-- 基础字段规范
CREATE TABLE users (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '主键ID',
    uuid CHAR(36) NOT NULL UNIQUE COMMENT '用户UUID',
    username VARCHAR(50) NOT NULL UNIQUE COMMENT '用户名',
    email VARCHAR(100) NOT NULL UNIQUE COMMENT '邮箱',
    password_hash VARCHAR(255) NOT NULL COMMENT '密码哈希',
    status TINYINT DEFAULT 1 COMMENT '状态: 0-禁用, 1-启用',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    deleted_at TIMESTAMP NULL COMMENT '删除时间',
    
    INDEX idx_users_email (email),
    INDEX idx_users_username (username),
    INDEX idx_users_status (status),
    INDEX idx_users_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户表';
```

#### 4.3.3 数据类型规范
| 数据类型 | 使用场景 | 示例 |
|----------|----------|------|
| BIGINT | 主键ID | `id BIGINT PRIMARY KEY AUTO_INCREMENT` |
| CHAR(36) | UUID | `uuid CHAR(36) NOT NULL UNIQUE` |
| VARCHAR | 变长字符串 | `username VARCHAR(50)` |
| TEXT | 长文本 | `description TEXT` |
| DECIMAL | 精确数值 | `price DECIMAL(10,2)` |
| TIMESTAMP | 时间戳 | `created_at TIMESTAMP` |
| TINYINT | 状态枚举 | `status TINYINT DEFAULT 1` |
| JSON | JSON数据 | `metadata JSON` |

### 4.4 API响应设计规范

#### 4.4.1 统一响应格式
```python
from pydantic import BaseModel
from typing import Optional, Any, List

class ApiResponse[T](BaseModel):
    """统一API响应格式"""
    code: int = 200
    message: str = "success"
    data: Optional[T] = None
    timestamp: int = Field(default_factory=lambda: int(time.time()))
    request_id: Optional[str] = None

class PaginatedResponse[T](BaseModel):
    """分页响应格式"""
    items: List[T]
    total: int
    page: int
    size: int
    pages: int
```

#### 4.4.2 HTTP状态码规范
| 状态码 | 含义 | 使用场景 |
|--------|------|----------|
| 200 | OK | 请求成功 |
| 201 | Created | 资源创建成功 |
| 204 | No Content | 删除成功 |
| 400 | Bad Request | 请求参数错误 |
| 401 | Unauthorized | 未认证 |
| 403 | Forbidden | 无权限 |
| 404 | Not Found | 资源不存在 |
| 409 | Conflict | 资源冲突 |
| 422 | Unprocessable Entity | 数据验证失败 |
| 500 | Internal Server Error | 服务器内部错误 |

#### 4.4.3 错误响应格式
```python
class ErrorResponse(BaseModel):
    """错误响应格式"""
    code: int
    message: str
    details: Optional[Dict[str, Any]] = None
    timestamp: int = Field(default_factory=lambda: int(time.time()))
    request_id: Optional[str] = None

# 示例错误响应
{
    "code": 400,
    "message": "请求参数错误",
    "details": {
        "field": "email",
        "error": "邮箱格式不正确"
    },
    "timestamp": 1703123456,
    "request_id": "req_123456789"
}
```

#### 4.4.4 分页参数规范
```python
class PaginationParams(BaseModel):
    """分页参数"""
    page: int = Field(default=1, ge=1, description="页码")
    size: int = Field(default=20, ge=1, le=100, description="每页数量")
    sort: Optional[str] = Field(default=None, description="排序字段")
    order: Optional[str] = Field(default="desc", regex="^(asc|desc)$", description="排序方向")

class SearchParams(BaseModel):
    """搜索参数"""
    keyword: Optional[str] = Field(default=None, description="关键词")
    filters: Optional[Dict[str, Any]] = Field(default=None, description="过滤条件")
```

## 5. 模块开发进度表

### 5.1 核心模块进度

| 模块名称 | 负责人 | 开始时间 | 预计完成 | 当前状态 | 完成度 | 备注 |
|----------|--------|----------|----------|----------|--------|------|
| 用户认证模块 | 张三 | 2024-01-01 | 2024-01-15 | ✅ 已完成 | 100% | JWT双Token机制 |
| RBAC权限模块 | 李四 | 2024-01-10 | 2024-01-25 | ✅ 已完成 | 100% | 三层权限模型 |
| 依赖注入容器 | 王五 | 2024-01-05 | 2024-01-20 | ✅ 已完成 | 100% | 支持三种生命周期 |
| 事件驱动系统 | 赵六 | 2024-01-15 | 2024-01-30 | 🔄 进行中 | 80% | 异步事件处理优化中 |
| 缓存管理模块 | 钱七 | 2024-01-20 | 2024-02-05 | 🔄 进行中 | 60% | Redis集群支持开发中 |

### 5.2 业务模块进度

| 模块名称 | 负责人 | 开始时间 | 预计完成 | 当前状态 | 完成度 | 备注 |
|----------|--------|----------|----------|----------|--------|------|
| 车辆管理模块 | 孙八 | 2024-01-25 | 2024-02-15 | 🔄 进行中 | 70% | 基础CRUD已完成 |
| 品牌管理模块 | 周九 | 2024-02-01 | 2024-02-20 | 📋 待开始 | 0% | 等待车辆模块完成 |
| 新闻资讯模块 | 吴十 | 2024-02-05 | 2024-02-25 | 📋 待开始 | 0% | 内容管理系统 |
| 二手车交易模块 | 郑一 | 2024-02-10 | 2024-03-05 | 📋 待开始 | 0% | 交易流程设计中 |
| 改装知识模块 | 王二 | 2024-02-15 | 2024-03-10 | 📋 待开始 | 0% | 知识库架构设计 |
| 维护指南模块 | 李三 | 2024-02-20 | 2024-03-15 | 📋 待开始 | 0% | 维护流程梳理 |
| 搜索推荐模块 | 张四 | 2024-03-01 | 2024-03-25 | 📋 待开始 | 0% | Elasticsearch集成 |

### 5.3 基础设施模块进度

| 模块名称 | 负责人 | 开始时间 | 预计完成 | 当前状态 | 完成度 | 备注 |
|----------|--------|----------|----------|----------|--------|------|
| 日志监控系统 | 赵五 | 2024-01-30 | 2024-02-20 | 🔄 进行中 | 50% | ELK Stack部署中 |
| 文件存储服务 | 钱六 | 2024-02-05 | 2024-02-25 | 📋 待开始 | 0% | 对象存储方案选型 |
| 消息队列服务 | 孙七 | 2024-02-10 | 2024-03-01 | 📋 待开始 | 0% | RabbitMQ集群 |
| API网关服务 | 周八 | 2024-02-15 | 2024-03-10 | 📋 待开始 | 0% | 限流熔断机制 |
| 配置中心服务 | 吴九 | 2024-02-20 | 2024-03-15 | 📋 待开始 | 0% | 动态配置管理 |

### 5.4 测试模块进度

| 模块名称 | 负责人 | 开始时间 | 预计完成 | 当前状态 | 完成度 | 备注 |
|----------|--------|----------|----------|----------|--------|------|
| 单元测试框架 | 郑十 | 2024-01-15 | 2024-02-01 | ✅ 已完成 | 100% | pytest + coverage |
| 集成测试套件 | 王一 | 2024-02-01 | 2024-02-20 | 🔄 进行中 | 40% | API测试用例编写中 |
| 性能测试工具 | 李二 | 2024-02-10 | 2024-03-01 | 📋 待开始 | 0% | 压力测试方案设计 |
| 自动化测试CI | 张三 | 2024-02-15 | 2024-03-05 | 📋 待开始 | 0% | GitHub Actions配置 |

## 6. 模块开发要求

### 6.1 通用开发要求

#### 6.1.1 代码质量要求
- **测试覆盖率**: 单元测试覆盖率不低于80%
- **代码复杂度**: 圈复杂度不超过10
- **类型提示**: 所有公共接口必须有完整的类型提示
- **文档字符串**: 所有公共类和方法必须有详细的文档字符串
- **代码审查**: 所有代码必须经过至少一人的代码审查

#### 6.1.2 性能要求
- **响应时间**: API响应时间P95不超过100ms
- **并发支持**: 支持1000+并发用户
- **数据库查询**: 单个查询执行时间不超过50ms
- **内存使用**: 单个请求内存使用不超过100MB
- **缓存命中率**: 热点数据缓存命中率不低于80%

#### 6.1.3 安全要求
- **输入验证**: 所有用户输入必须进行严格验证
- **SQL注入防护**: 使用参数化查询，禁止字符串拼接
- **XSS防护**: 输出数据必须进行适当的转义
- **权限控制**: 所有敏感操作必须进行权限检查
- **日志记录**: 所有安全相关操作必须记录日志

### 6.2 模块特定要求

#### 6.2.1 数据模型模块
```python
# 必须继承基础模型类
class Vehicle(Base, TimestampMixin, SoftDeleteMixin):
    __tablename__ = "vehicles"
    
    # 必须有主键和UUID
    id: Mapped[int] = mapped_column(primary_key=True)
    uuid: Mapped[str] = mapped_column(String(36), unique=True, default=lambda: str(uuid4()))
    
    # 必须有创建和更新时间
    created_at: Mapped[datetime] = mapped_column(default=func.now())
    updated_at: Mapped[datetime] = mapped_column(default=func.now(), onupdate=func.now())
    
    # 软删除字段
    deleted_at: Mapped[Optional[datetime]] = mapped_column(default=None)
    
    # 必须有表注释
    __table_args__ = {'comment': '车辆信息表'}
```

#### 6.2.2 Schema模块
```python
# 必须继承基础Schema类
class VehicleBase(BaseModel):
    """车辆基础Schema"""
    name: str = Field(..., min_length=1, max_length=100, description="车辆名称")
    brand_id: int = Field(..., gt=0, description="品牌ID")
    
    class Config:
        from_attributes = True
        json_encoders = {
            datetime: lambda v: v.isoformat()
        }

class VehicleCreate(VehicleBase):
    """创建车辆Schema"""
    pass

class VehicleUpdate(BaseModel):
    """更新车辆Schema"""
    name: Optional[str] = Field(None, min_length=1, max_length=100)
    brand_id: Optional[int] = Field(None, gt=0)

class VehicleResponse(VehicleBase):
    """车辆响应Schema"""
    id: int
    uuid: str
    created_at: datetime
    updated_at: datetime
```

#### 6.2.3 Repository模块
```python
# 必须继承基础Repository类
class VehicleRepository(BaseRepository[Vehicle]):
    def __init__(self, db: AsyncSession):
        super().__init__(db, Vehicle)
    
    # 必须实现业务相关的查询方法
    async def get_by_brand(self, brand_id: int) -> List[Vehicle]:
        result = await self.db.execute(
            select(Vehicle).where(
                Vehicle.brand_id == brand_id,
                Vehicle.deleted_at.is_(None)
            )
        )
        return result.scalars().all()
    
    # 必须实现搜索方法
    async def search(self, keyword: str) -> List[Vehicle]:
        result = await self.db.execute(
            select(Vehicle).where(
                Vehicle.name.contains(keyword),
                Vehicle.deleted_at.is_(None)
            )
        )
        return result.scalars().all()
```

#### 6.2.4 Service模块
```python
# 必须使用依赖注入装饰器
@injectable(ServiceLifetime.SCOPED)
class VehicleService(BusinessService[Vehicle]):
    def __init__(self, db: AsyncSession, event_bus: EventBus, cache: CacheService):
        super().__init__(db)
        self._repository = VehicleRepository(db)
        self._event_bus = event_bus
        self._cache = cache
    
    # 必须实现事务管理
    @transactional
    async def create_vehicle(self, data: VehicleCreate) -> Vehicle:
        vehicle = Vehicle(**data.dict())
        vehicle = await self._repository.create(vehicle)
        
        # 必须发布领域事件
        await self._event_bus.publish(VehicleCreatedEvent(vehicle.id))
        
        # 必须清理相关缓存
        await self._cache.delete_pattern("vehicles:*")
        
        return vehicle
    
    # 必须实现缓存策略
    async def get_vehicle(self, vehicle_id: int) -> Optional[Vehicle]:
        cache_key = f"vehicle:{vehicle_id}"
        cached = await self._cache.get(cache_key)
        if cached:
            return Vehicle.parse_obj(cached)
        
        vehicle = await self._repository.get_by_id(vehicle_id)
        if vehicle:
            await self._cache.set(cache_key, vehicle.dict(), expire=3600)
        
        return vehicle
```

#### 6.2.5 Router模块
```python
# 必须使用统一的路由前缀和标签
router = APIRouter(prefix="/vehicles", tags=["vehicles"])

# 必须使用依赖注入获取服务
@router.post("/")
@api_response("创建车辆成功")
async def create_vehicle(
    data: VehicleCreate,
    service: VehicleService = inject_service(VehicleService),
    current_user: User = Depends(get_current_user)
):
    """创建车辆"""
    # 必须进行权限检查
    if not await has_permission(current_user, "vehicle:create"):
        raise HTTPException(status_code=403, detail="无权限创建车辆")
    
    # 业务逻辑处理
    vehicle = await service.create_vehicle(data)
    return VehicleResponse.from_orm(vehicle)

# 必须实现分页查询
@router.get("/")
@paginated_api_response("获取车辆列表成功")
async def get_vehicles(
    pagination: PaginationParams = Depends(),
    search: SearchParams = Depends(),
    service: VehicleService = inject_service(VehicleService)
):
    """获取车辆列表"""
    vehicles, total = await service.get_vehicles_paginated(
        page=pagination.page,
        size=pagination.size,
        keyword=search.keyword,
        filters=search.filters
    )
    
    return {
        "items": [VehicleResponse.from_orm(v) for v in vehicles],
        "total": total,
        "page": pagination.page,
        "size": pagination.size
    }
```

### 6.3 提交要求

#### 6.3.1 代码提交规范
```bash
# 提交信息格式
<type>(<scope>): <subject>

<body>

<footer>

# 示例
feat(vehicle): 添加车辆创建功能

- 实现车辆基础信息创建
- 添加品牌关联验证
- 集成事件发布机制

Closes #123
```

#### 6.3.2 分支管理规范
- **主分支**: `main` - 生产环境代码
- **开发分支**: `develop` - 开发环境代码
- **功能分支**: `feature/模块名-功能名` - 功能开发
- **修复分支**: `hotfix/问题描述` - 紧急修复
- **发布分支**: `release/版本号` - 版本发布

#### 6.3.3 代码审查要求
- 所有代码必须经过至少一人的代码审查
- 审查内容包括：代码质量、性能、安全性、可维护性
- 必须通过所有自动化测试
- 必须更新相关文档

### 6.4 部署要求

#### 6.4.1 环境配置
```yaml
# docker-compose.yml
version: '3.8'
services:
  api:
    build: .
    environment:
      - DATABASE_URL=${DATABASE_URL}
      - REDIS_URL=${REDIS_URL}
      - SECRET_KEY=${SECRET_KEY}
    depends_on:
      - db
      - redis
    
  db:
    image: mysql:8.0
    environment:
      - MYSQL_ROOT_PASSWORD=${MYSQL_ROOT_PASSWORD}
      - MYSQL_DATABASE=${MYSQL_DATABASE}
    
  redis:
    image: redis:7-alpine
```

#### 6.4.2 健康检查
```python
@router.get("/health")
async def health_check():
    """健康检查"""
    return {
        "status": "healthy",
        "timestamp": datetime.utcnow().isoformat(),
        "version": "1.0.0"
    }

@router.get("/health/db")
async def db_health_check(db: AsyncSession = Depends(get_async_db)):
    """数据库健康检查"""
    try:
        await db.execute(text("SELECT 1"))
        return {"status": "healthy", "database": "connected"}
    except Exception as e:
        raise HTTPException(status_code=503, detail=f"Database unhealthy: {str(e)}")
```

---

**文档版本**: v1.0  
**最后更新**: 2024-01-25  
**维护人员**: 技术架构组