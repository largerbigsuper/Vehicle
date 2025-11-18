# 🌐 API设计规范

## 📋 概览

**目标**: 统一API设计标准，提供一致的接口体验  
**原则**: RESTful、简洁、一致、可扩展  
**版本**: v1.0  

## 🎯 设计原则

### 1. RESTful设计

```
GET    /api/v1/vehicles        # 获取车辆列表
GET    /api/v1/vehicles/{id}   # 获取单个车辆
POST   /api/v1/vehicles        # 创建车辆
PUT    /api/v1/vehicles/{id}   # 更新车辆
DELETE /api/v1/vehicles/{id}   # 删除车辆
```

### 2. 统一响应格式

```json
{
  "success": true,
  "code": 0,
  "message": "操作成功",
  "data": {},
  "timestamp": "2024-12-19T10:30:00Z",
  "request_id": "req_123456789"
}
```

## 📝 URL设计规范

### 1. 基础结构

```
https://api.example.com/api/v1/resource
│                      │   │  │
│                      │   │  └─ 资源名(复数)
│                      │   └─ 版本号
│                      └─ API前缀
└─ 域名
```

### 2. 路径规范

```bash
# ✅ 正确示例
GET /api/v1/vehicles
GET /api/v1/vehicles/123
GET /api/v1/vehicles/123/reviews
POST /api/v1/vehicles/123/reviews

# ❌ 错误示例
GET /api/v1/getVehicles          # 不要在URL中使用动词
GET /api/v1/vehicle              # 资源名应使用复数
GET /api/v1/vehicles-list        # 不要使用连字符
```

### 3. 查询参数

```bash
# 分页参数
GET /api/v1/vehicles?page=1&size=20

# 过滤参数
GET /api/v1/vehicles?brand_id=1&price_min=5000&price_max=10000

# 排序参数
GET /api/v1/vehicles?sort=price&order=desc

# 搜索参数
GET /api/v1/vehicles?keyword=电动车&category=scooter
```

## 🔧 HTTP方法规范

| 方法 | 用途 | 示例 | 响应状态码 |
|------|------|------|------------|
| GET | 获取资源 | `GET /vehicles` | 200, 404 |
| POST | 创建资源 | `POST /vehicles` | 201, 400, 422 |
| PUT | 完整更新 | `PUT /vehicles/123` | 200, 404, 400 |
| PATCH | 部分更新 | `PATCH /vehicles/123` | 200, 404, 400 |
| DELETE | 删除资源 | `DELETE /vehicles/123` | 204, 404 |

## 📊 响应格式规范

### 1. 成功响应

```json
// 单个资源
{
  "success": true,
  "code": 0,
  "message": "获取成功",
  "data": {
    "id": 1,
    "name": "小牛电动车",
    "price": 5999.00
  },
  "timestamp": "2024-12-19T10:30:00Z",
  "request_id": "req_123456789"
}

// 资源列表
{
  "success": true,
  "code": 0,
  "message": "查询成功",
  "data": {
    "items": [
      {"id": 1, "name": "车辆1"},
      {"id": 2, "name": "车辆2"}
    ],
    "total": 100,
    "page": 1,
    "size": 20,
    "pages": 5
  },
  "timestamp": "2024-12-19T10:30:00Z",
  "request_id": "req_123456789"
}
```

### 2. 错误响应

```json
// 业务错误
{
  "success": false,
  "code": 1001,
  "message": "用户名已存在",
  "data": null,
  "errors": {
    "username": ["用户名已被使用"]
  },
  "timestamp": "2024-12-19T10:30:00Z",
  "request_id": "req_123456789"
}

// 验证错误
{
  "success": false,
  "code": 1002,
  "message": "数据验证失败",
  "data": null,
  "errors": {
    "email": ["邮箱格式不正确"],
    "password": ["密码长度至少8位"]
  },
  "timestamp": "2024-12-19T10:30:00Z",
  "request_id": "req_123456789"
}
```

## 🔢 状态码规范

### 1. 成功状态码

| 状态码 | 含义 | 使用场景 |
|--------|------|----------|
| 200 | OK | GET请求成功，PUT/PATCH更新成功 |
| 201 | Created | POST创建资源成功 |
| 204 | No Content | DELETE删除成功 |

### 2. 客户端错误

| 状态码 | 含义 | 使用场景 |
|--------|------|----------|
| 400 | Bad Request | 请求参数错误 |
| 401 | Unauthorized | 未认证 |
| 403 | Forbidden | 无权限 |
| 404 | Not Found | 资源不存在 |
| 409 | Conflict | 资源冲突 |
| 422 | Unprocessable Entity | 数据验证失败 |
| 429 | Too Many Requests | 请求频率限制 |

### 3. 服务器错误

| 状态码 | 含义 | 使用场景 |
|--------|------|----------|
| 500 | Internal Server Error | 服务器内部错误 |
| 502 | Bad Gateway | 网关错误 |
| 503 | Service Unavailable | 服务不可用 |

## 📝 请求/响应示例

### 1. 用户认证

```bash
# 用户登录
POST /api/v1/auth/login
Content-Type: application/json

{
  "username": "testuser",
  "password": "password123"
}

# 响应
HTTP/1.1 200 OK
{
  "success": true,
  "code": 0,
  "message": "登录成功",
  "data": {
    "user_id": 1,
    "username": "testuser",
    "access_token": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...",
    "refresh_token": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...",
    "token_type": "bearer",
    "expires_in": 900
  }
}
```

### 2. 车辆管理

```bash
# 创建车辆
POST /api/v1/vehicles
Authorization: Bearer eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...
Content-Type: application/json

{
  "name": "小牛NGT",
  "brand_id": 1,
  "price": 5999.00,
  "max_speed": 50,
  "range_km": 80
}

# 响应
HTTP/1.1 201 Created
{
  "success": true,
  "code": 0,
  "message": "创建成功",
  "data": {
    "id": 123,
    "name": "小牛NGT",
    "brand_id": 1,
    "price": 5999.00,
    "created_at": "2024-12-19T10:30:00Z"
  }
}
```

### 3. 分页查询

```bash
# 获取车辆列表
GET /api/v1/vehicles?page=1&size=20&brand_id=1&sort=price&order=asc

# 响应
HTTP/1.1 200 OK
{
  "success": true,
  "code": 0,
  "message": "查询成功",
  "data": {
    "items": [
      {
        "id": 1,
        "name": "小牛NGT",
        "brand": {
          "id": 1,
          "name": "小牛电动"
        },
        "price": 5999.00
      }
    ],
    "total": 50,
    "page": 1,
    "size": 20,
    "pages": 3
  }
}
```

## 🔐 认证授权规范

### 1. JWT Token格式

```bash
# 请求头
Authorization: Bearer eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...

# Token payload
{
  "sub": "1",
  "session_id": "sess_123456",
  "permissions": ["vehicle:read", "vehicle:create"],
  "exp": 1703123456,
  "iat": 1703120456
}
```

### 2. 权限检查

```python
# 路由权限装饰器
@router.post("/vehicles")
@require_permission("vehicle:create")
async def create_vehicle():
    pass

# 动态权限检查
if not await rbac.check_permission(user_id, "vehicle:update"):
    raise HTTPException(status_code=403, detail="无权限")
```

## 📋 数据验证规范

### 1. 请求验证

```python
from pydantic import BaseModel, Field, validator

class VehicleCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=200, description="车辆名称")
    brand_id: int = Field(..., gt=0, description="品牌ID")
    price: Optional[float] = Field(None, ge=0, description="价格")
    
    @validator('name')
    def validate_name(cls, v):
        if not v.strip():
            raise ValueError('车辆名称不能为空')
        return v.strip()
```

### 2. 响应验证

```python
class VehicleResponse(BaseModel):
    id: int
    name: str
    brand_id: int
    price: Optional[float]
    created_at: datetime
    
    class Config:
        from_attributes = True
        json_encoders = {
            datetime: lambda v: v.strftime('%Y-%m-%d %H:%M:%S')
        }
```

## 🔄 版本管理

### 1. URL版本控制

```bash
# 当前版本
GET /api/v1/vehicles

# 新版本
GET /api/v2/vehicles

# 版本兼容性
GET /api/v1/vehicles  # 继续支持
GET /api/v2/vehicles  # 新功能
```

### 2. 向后兼容

```python
# 版本路由配置
v1_router = APIRouter(prefix="/api/v1")
v2_router = APIRouter(prefix="/api/v2")

# V1版本 - 保持兼容
@v1_router.get("/vehicles")
async def get_vehicles_v1():
    # 旧版本实现
    pass

# V2版本 - 新功能
@v2_router.get("/vehicles")
async def get_vehicles_v2():
    # 新版本实现，支持更多功能
    pass
```

## 📊 性能规范

### 1. 分页限制

```python
class PaginationParams(BaseModel):
    page: int = Field(1, ge=1, description="页码")
    size: int = Field(20, ge=1, le=100, description="每页数量")  # 限制最大100
```

### 2. 响应时间要求

| 接口类型 | 响应时间要求 |
|----------|--------------|
| 简单查询 | < 100ms |
| 复杂查询 | < 500ms |
| 数据创建 | < 200ms |
| 文件上传 | < 5s |

### 3. 缓存策略

```python
# 缓存头设置
@router.get("/vehicles/{vehicle_id}")
async def get_vehicle(vehicle_id: int, response: Response):
    vehicle = await vehicle_service.get_by_id(vehicle_id)
    
    # 设置缓存头
    response.headers["Cache-Control"] = "public, max-age=3600"
    response.headers["ETag"] = f'"{vehicle.updated_at.timestamp()}"'
    
    return vehicle
```

## 🧪 API测试规范

### 1. 测试用例结构

```python
class TestVehicleAPI:
    """车辆API测试"""
    
    async def test_get_vehicle_success(self, client):
        """测试获取车辆成功"""
        response = await client.get("/api/v1/vehicles/1")
        
        assert response.status_code == 200
        data = response.json()
        assert data["success"] is True
        assert data["data"]["id"] == 1
    
    async def test_create_vehicle_validation_error(self, client, auth_headers):
        """测试创建车辆验证错误"""
        invalid_data = {"name": ""}  # 空名称
        
        response = await client.post(
            "/api/v1/vehicles",
            json=invalid_data,
            headers=auth_headers
        )
        
        assert response.status_code == 422
        data = response.json()
        assert data["success"] is False
        assert "name" in data["errors"]
```

## 📚 API文档规范

### 1. OpenAPI配置

```python
app = FastAPI(
    title="懂摩帝 API",
    description="两轮电动车信息资讯与交易平台API",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)
```

### 2. 接口文档

```python
@router.post(
    "/vehicles",
    response_model=SuccessResponse[VehicleResponse],
    summary="创建车辆",
    description="创建新的车辆信息",
    responses={
        201: {"description": "创建成功"},
        400: {"description": "请求参数错误"},
        401: {"description": "未认证"},
        403: {"description": "无权限"},
        422: {"description": "数据验证失败"}
    }
)
async def create_vehicle():
    """
    创建车辆
    
    - **name**: 车辆名称 (必填)
    - **brand_id**: 品牌ID (必填)
    - **price**: 价格 (可选)
    """
    pass
```

---

*本文档定义了VehicleApi项目的API设计规范，确保接口的一致性和可维护性。*