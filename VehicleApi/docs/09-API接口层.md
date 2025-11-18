# 🌐 API接口层

## 📋 系统概览

**设计目标**: 提供统一的RESTful API接口  
**核心特性**: 路由设计、响应格式、错误处理  
**技术栈**: FastAPI + Pydantic + 依赖注入  

## 🏗️ 架构设计

### API层架构

```
┌─────────────────────────────────────┐
│            Client                   │  ← 客户端
└─────────────────────────────────────┘
              │ HTTP Request
┌─────────────────────────────────────┐
│          Middleware                 │  ← 中间件层
└─────────────────────────────────────┘
              │
┌─────────────────────────────────────┐
│           Router Layer              │  ← 路由层
│  ┌─────────────────────────────────┐│
│  │    Request Validation           ││  ← 请求验证
│  └─────────────────────────────────┘│
│  ┌─────────────────────────────────┐│
│  │    Business Logic Call          ││  ← 业务调用
│  └─────────────────────────────────┘│
│  ┌─────────────────────────────────┐│
│  │    Response Formatting          ││  ← 响应格式化
│  └─────────────────────────────────┘│
└─────────────────────────────────────┘
              │
┌─────────────────────────────────────┐
│         Service Layer               │  ← 业务服务层
└─────────────────────────────────────┘
```

## 🔧 核心实现

### 1. 统一响应格式

```python
# app/schemas/responses.py
from typing import Generic, TypeVar, Optional, Any
from pydantic import BaseModel, Field
from datetime import datetime

T = TypeVar('T')

class BaseResponse(BaseModel):
    """基础响应格式"""
    success: bool = True
    code: int = 0
    message: str = "操作成功"
    timestamp: datetime = Field(default_factory=datetime.utcnow)
    request_id: Optional[str] = None

class SuccessResponse(BaseResponse, Generic[T]):
    """成功响应"""
    data: Optional[T] = None

class ErrorResponse(BaseResponse):
    """错误响应"""
    success: bool = False
    data: Optional[Any] = None
    errors: Optional[dict] = None

class PaginatedResponse(BaseResponse, Generic[T]):
    """分页响应"""
    data: 'PaginatedData[T]'

class PaginatedData(BaseModel, Generic[T]):
    """分页数据"""
    items: list[T]
    total: int
    page: int
    size: int
    pages: int
```

### 2. 响应装饰器

```python
# app/core/decorators/response.py
from functools import wraps
from fastapi import Request
from app.schemas.responses import SuccessResponse, PaginatedResponse

def api_response(message: str = "操作成功"):
    """API响应装饰器"""
    def decorator(func):
        @wraps(func)
        async def wrapper(*args, **kwargs):
            # 获取请求对象
            request = None
            for arg in args:
                if isinstance(arg, Request):
                    request = arg
                    break
            
            # 执行业务逻辑
            result = await func(*args, **kwargs)
            
            # 包装响应
            response = SuccessResponse(
                message=message,
                data=result,
                request_id=getattr(request.state, 'request_id', None) if request else None
            )
            
            return response
        return wrapper
    return decorator

def paginated_response(message: str = "查询成功"):
    """分页响应装饰器"""
    def decorator(func):
        @wraps(func)
        async def wrapper(*args, **kwargs):
            request = None
            for arg in args:
                if isinstance(arg, Request):
                    request = arg
                    break
            
            result = await func(*args, **kwargs)
            
            # 构建分页响应
            response = PaginatedResponse(
                message=message,
                data=result,
                request_id=getattr(request.state, 'request_id', None) if request else None
            )
            
            return response
        return wrapper
    return decorator
```

## 📝 具体路由实现

### 1. 用户认证路由

```python
# app/routers/auth.py
from fastapi import APIRouter, Depends, HTTPException, Request, status
from app.schemas.auth import LoginRequest, LoginResponse, RegisterRequest
from app.schemas.responses import SuccessResponse
from app.services.auth_service import AuthService
from app.core.decorators.response import api_response

router = APIRouter(prefix="/auth", tags=["认证"])

@router.post("/register", response_model=SuccessResponse[LoginResponse])
@api_response("注册成功")
async def register(
    request: Request,
    register_data: RegisterRequest,
    auth_service: AuthService = Depends(get_auth_service)
):
    """用户注册"""
    # 注册用户
    user = await auth_service.register_user(register_data)
    
    # 创建会话和Token
    session = await auth_service.create_session(
        user.id,
        request.client.host,
        request.headers.get("user-agent", "")
    )
    
    tokens = await auth_service.create_tokens(user.id, session["session_id"])
    
    return LoginResponse(
        user_id=user.id,
        username=user.username,
        email=user.email,
        **tokens
    )

@router.post("/login", response_model=SuccessResponse[LoginResponse])
@api_response("登录成功")
async def login(
    request: Request,
    login_data: LoginRequest,
    auth_service: AuthService = Depends(get_auth_service)
):
    """用户登录"""
    # 验证用户
    user = await auth_service.authenticate_user(
        login_data.username,
        login_data.password
    )
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="用户名或密码错误"
        )
    
    # 创建会话
    session = await auth_service.create_session(
        user.id,
        request.client.host,
        request.headers.get("user-agent", "")
    )
    
    # 生成Token
    tokens = await auth_service.create_tokens(user.id, session["session_id"])
    
    return LoginResponse(
        user_id=user.id,
        username=user.username,
        email=user.email,
        **tokens
    )

@router.post("/logout", response_model=SuccessResponse[None])
@api_response("退出成功")
async def logout(
    current_user: dict = Depends(get_current_user),
    auth_service: AuthService = Depends(get_auth_service)
):
    """用户退出"""
    await auth_service.revoke_session(current_user["session_id"])
    return None
```

### 2. 车辆管理路由

```python
# app/routers/vehicles.py
from fastapi import APIRouter, Depends, HTTPException, Request, Query
from app.schemas.vehicle import VehicleCreate, VehicleUpdate, VehicleResponse, VehicleSearchQuery
from app.schemas.responses import SuccessResponse, PaginatedResponse
from app.services.vehicle_service import VehicleService
from app.core.auth.dependencies import get_current_user, require_permission

router = APIRouter(prefix="/vehicles", tags=["车辆管理"])

@router.get("/{vehicle_id}", response_model=SuccessResponse[VehicleResponse])
@api_response("获取车辆成功")
async def get_vehicle(
    vehicle_id: int,
    request: Request,
    current_user: dict = Depends(get_current_user_optional),
    vehicle_service: VehicleService = Depends(get_vehicle_service)
):
    """获取车辆详情"""
    vehicle = await vehicle_service.get_by_id(vehicle_id)
    
    if not vehicle:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="车辆不存在"
        )
    
    # 记录浏览
    await vehicle_service.record_view(
        vehicle_id,
        current_user.get("user_id") if current_user else None,
        request.client.host
    )
    
    return VehicleResponse.from_orm(vehicle)

@router.get("/", response_model=PaginatedResponse[VehicleResponse])
@paginated_response("获取车辆列表成功")
async def get_vehicles(
    page: int = Query(1, ge=1, description="页码"),
    size: int = Query(20, ge=1, le=100, description="每页数量"),
    brand_id: Optional[int] = Query(None, description="品牌ID"),
    keyword: Optional[str] = Query(None, description="搜索关键词"),
    vehicle_service: VehicleService = Depends(get_vehicle_service)
):
    """获取车辆列表"""
    search_query = VehicleSearchQuery(
        page=page,
        size=size,
        brand_id=brand_id,
        keyword=keyword
    )
    
    result = await vehicle_service.search_vehicles(search_query)
    
    return {
        "items": [VehicleResponse.from_orm(v) for v in result["items"]],
        "total": result["total"],
        "page": result["page"],
        "size": result["size"],
        "pages": result["pages"]
    }

@router.post("/", response_model=SuccessResponse[VehicleResponse])
@api_response("创建车辆成功")
@require_permission("vehicle:create")
async def create_vehicle(
    vehicle_data: VehicleCreate,
    current_user: dict = Depends(get_current_user),
    vehicle_service: VehicleService = Depends(get_vehicle_service)
):
    """创建车辆"""
    vehicle = await vehicle_service.create_vehicle(
        vehicle_data,
        current_user["user_id"]
    )
    
    return VehicleResponse.from_orm(vehicle)

@router.put("/{vehicle_id}", response_model=SuccessResponse[VehicleResponse])
@api_response("更新车辆成功")
@require_permission("vehicle:update")
async def update_vehicle(
    vehicle_id: int,
    vehicle_data: VehicleUpdate,
    current_user: dict = Depends(get_current_user),
    vehicle_service: VehicleService = Depends(get_vehicle_service)
):
    """更新车辆"""
    vehicle = await vehicle_service.update_vehicle(vehicle_id, vehicle_data)
    
    if not vehicle:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="车辆不存在"
        )
    
    return VehicleResponse.from_orm(vehicle)

@router.delete("/{vehicle_id}", response_model=SuccessResponse[None])
@api_response("删除车辆成功")
@require_permission("vehicle:delete")
async def delete_vehicle(
    vehicle_id: int,
    current_user: dict = Depends(get_current_user),
    vehicle_service: VehicleService = Depends(get_vehicle_service)
):
    """删除车辆"""
    success = await vehicle_service.delete_vehicle(vehicle_id)
    
    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="车辆不存在"
        )
    
    return None
```

### 3. 新闻管理路由

```python
# app/routers/news.py
from fastapi import APIRouter, Depends, HTTPException, Query
from app.schemas.news import NewsCreate, NewsUpdate, NewsResponse
from app.services.news_service import NewsService

router = APIRouter(prefix="/news", tags=["新闻管理"])

@router.get("/", response_model=PaginatedResponse[NewsResponse])
@paginated_response("获取新闻列表成功")
async def get_news_list(
    page: int = Query(1, ge=1),
    size: int = Query(20, ge=1, le=100),
    category: Optional[str] = Query(None, description="新闻分类"),
    news_service: NewsService = Depends(get_news_service)
):
    """获取新闻列表"""
    if category:
        result = await news_service.get_by_category(category, page, size)
    else:
        result = await news_service.get_published_news(page, size)
    
    return {
        "items": [NewsResponse.from_orm(n) for n in result["items"]],
        "total": result["total"],
        "page": page,
        "size": size,
        "pages": result["pages"]
    }

@router.get("/featured", response_model=SuccessResponse[list[NewsResponse]])
@api_response("获取推荐新闻成功")
async def get_featured_news(
    limit: int = Query(5, ge=1, le=20),
    news_service: NewsService = Depends(get_news_service)
):
    """获取推荐新闻"""
    news_list = await news_service.get_featured_news(limit)
    return [NewsResponse.from_orm(n) for n in news_list]

@router.post("/", response_model=SuccessResponse[NewsResponse])
@api_response("创建新闻成功")
@require_permission("news:create")
async def create_news(
    news_data: NewsCreate,
    current_user: dict = Depends(get_current_user),
    news_service: NewsService = Depends(get_news_service)
):
    """创建新闻"""
    news = await news_service.create_news(news_data, current_user["user_id"])
    return NewsResponse.from_orm(news)
```

## 🛡️ 错误处理

### 1. 全局异常处理器

```python
# app/core/exception_handlers.py
from fastapi import Request, HTTPException
from fastapi.responses import JSONResponse
from app.schemas.responses import ErrorResponse
from app.core.exceptions import BusinessException, ValidationException

async def http_exception_handler(request: Request, exc: HTTPException):
    """HTTP异常处理器"""
    return JSONResponse(
        status_code=exc.status_code,
        content=ErrorResponse(
            code=exc.status_code,
            message=exc.detail,
            request_id=getattr(request.state, 'request_id', None)
        ).dict()
    )

async def business_exception_handler(request: Request, exc: BusinessException):
    """业务异常处理器"""
    return JSONResponse(
        status_code=400,
        content=ErrorResponse(
            code=1001,
            message=str(exc),
            request_id=getattr(request.state, 'request_id', None)
        ).dict()
    )

async def validation_exception_handler(request: Request, exc: ValidationException):
    """验证异常处理器"""
    return JSONResponse(
        status_code=422,
        content=ErrorResponse(
            code=1002,
            message="数据验证失败",
            errors=exc.errors,
            request_id=getattr(request.state, 'request_id', None)
        ).dict()
    )
```

### 2. 参数验证

```python
# app/schemas/common.py
from pydantic import BaseModel, Field, validator
from typing import Optional

class PaginationParams(BaseModel):
    """分页参数"""
    page: int = Field(1, ge=1, description="页码")
    size: int = Field(20, ge=1, le=100, description="每页数量")

class SearchParams(BaseModel):
    """搜索参数"""
    keyword: Optional[str] = Field(None, max_length=100, description="搜索关键词")
    
    @validator('keyword')
    def validate_keyword(cls, v):
        if v and len(v.strip()) < 2:
            raise ValueError('搜索关键词至少2个字符')
        return v.strip() if v else None
```

## 📊 API文档配置

### 1. OpenAPI配置

```python
# app/core/api_docs.py
from fastapi.openapi.utils import get_openapi

def custom_openapi(app):
    """自定义OpenAPI配置"""
    if app.openapi_schema:
        return app.openapi_schema
    
    openapi_schema = get_openapi(
        title="懂摩帝 API",
        version="1.0.0",
        description="两轮电动车信息资讯与交易平台API",
        routes=app.routes,
    )
    
    # 添加认证配置
    openapi_schema["components"]["securitySchemes"] = {
        "BearerAuth": {
            "type": "http",
            "scheme": "bearer",
            "bearerFormat": "JWT"
        }
    }
    
    app.openapi_schema = openapi_schema
    return app.openapi_schema
```

### 2. 标签和分组

```python
# app/core/tags.py
tags_metadata = [
    {
        "name": "认证",
        "description": "用户认证和授权相关接口",
    },
    {
        "name": "车辆管理",
        "description": "车辆信息的增删改查操作",
    },
    {
        "name": "新闻管理",
        "description": "新闻资讯的管理和发布",
    },
    {
        "name": "用户管理",
        "description": "用户信息管理",
    },
]
```

## 🧪 API测试

### 1. 测试客户端

```python
# tests/conftest.py
import pytest
from httpx import AsyncClient
from app.main import app

@pytest.fixture
async def client():
    """测试客户端"""
    async with AsyncClient(app=app, base_url="http://test") as ac:
        yield ac

@pytest.fixture
def auth_headers():
    """认证头部"""
    token = create_test_token(user_id=1)
    return {"Authorization": f"Bearer {token}"}
```

### 2. API测试用例

```python
# tests/routers/test_vehicles.py
class TestVehicleRoutes:
    
    async def test_get_vehicle_success(self, client):
        """测试获取车辆成功"""
        response = await client.get("/vehicles/1")
        
        assert response.status_code == 200
        data = response.json()
        assert data["success"] is True
        assert data["data"]["id"] == 1
    
    async def test_get_vehicle_not_found(self, client):
        """测试获取不存在的车辆"""
        response = await client.get("/vehicles/999")
        
        assert response.status_code == 404
        data = response.json()
        assert data["success"] is False
        assert "不存在" in data["message"]
    
    async def test_create_vehicle_success(self, client, auth_headers):
        """测试创建车辆成功"""
        vehicle_data = {
            "name": "测试车辆",
            "brand_id": 1,
            "price": 5000.00
        }
        
        response = await client.post(
            "/vehicles/",
            json=vehicle_data,
            headers=auth_headers
        )
        
        assert response.status_code == 200
        data = response.json()
        assert data["success"] is True
        assert data["data"]["name"] == "测试车辆"
```

## 📊 最佳实践

### 1. 路由设计
- 遵循RESTful设计原则
- 使用合适的HTTP方法和状态码
- 提供清晰的路径参数和查询参数

### 2. 响应格式
- 统一的响应结构
- 包含请求ID用于追踪
- 提供有意义的错误信息

### 3. 性能优化
- 合理的分页大小限制
- 使用缓存减少数据库查询
- 异步处理提升并发性能

---

*本文档描述了VehicleApi项目的API接口层设计，提供了完整的RESTful API实现方案。*