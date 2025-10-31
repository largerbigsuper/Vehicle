"""API文档配置"""

from typing import Dict, Any

# API标签定义
TAGS_METADATA = [
    {
        "name": "vehicles",
        "description": "车型管理相关接口",
        "externalDocs": {
            "description": "车型管理文档",
            "url": "/docs/vehicles",
        },
    },
    {
        "name": "users",
        "description": "用户管理相关接口",
        "externalDocs": {
            "description": "用户管理文档", 
            "url": "/docs/users",
        },
    },
    {
        "name": "news",
        "description": "新闻资讯相关接口",
    },
    {
        "name": "second-hand",
        "description": "二手车交易相关接口",
    },
    {
        "name": "modification",
        "description": "改装知识相关接口",
    },
    {
        "name": "maintenance",
        "description": "维护保养相关接口",
    },
    {
        "name": "auth",
        "description": "认证授权相关接口",
    },
]

# 响应示例
RESPONSE_EXAMPLES = {
    "success_response": {
        "summary": "成功响应示例",
        "value": {
            "success": True,
            "code": 0,
            "message": "操作成功",
            "data": {
                "id": 1,
                "name": "示例数据"
            },
            "timestamp": "2024-10-28T16:00:00.000000",
            "request_id": "550e8400-e29b-41d4-a716-446655440000"
        }
    },
    "error_response": {
        "summary": "错误响应示例",
        "value": {
            "success": False,
            "code": 1004,
            "message": "资源不存在",
            "data": None,
            "errors": {
                "detail": "请求的资源未找到"
            },
            "timestamp": "2024-10-28T16:00:00.000000",
            "request_id": "550e8400-e29b-41d4-a716-446655440000"
        }
    },
    "paginated_response": {
        "summary": "分页响应示例",
        "value": {
            "success": True,
            "code": 0,
            "message": "查询成功",
            "data": {
                "items": [
                    {"id": 1, "name": "项目1"},
                    {"id": 2, "name": "项目2"}
                ],
                "total": 100,
                "page": 1,
                "size": 20,
                "pages": 5
            },
            "timestamp": "2024-10-28T16:00:00.000000",
            "request_id": "550e8400-e29b-41d4-a716-446655440000"
        }
    },
    "validation_error_response": {
        "summary": "验证错误响应示例",
        "value": {
            "success": False,
            "code": 1006,
            "message": "数据验证失败",
            "data": None,
            "errors": {
                "field_errors": {
                    "email": "邮箱格式错误",
                    "password": "密码长度不足"
                }
            },
            "timestamp": "2024-10-28T16:00:00.000000",
            "request_id": "550e8400-e29b-41d4-a716-446655440000"
        }
    }
}

# OpenAPI配置
OPENAPI_CONFIG = {
    "title": "懂摩帝 API",
    "description": """
## 两轮电动车信息资讯与交易平台 API

### 功能特性
- 🚗 车型数据库管理
- 📰 新闻资讯发布
- 🛒 二手车交易
- 🔧 改装知识分享
- 🛠️ 维护保养指南
- 👥 用户管理系统

### 响应格式
所有API响应都遵循统一的格式规范：

#### 成功响应
```json
{
  "success": true,
  "code": 0,
  "message": "操作成功",
  "data": {...},
  "timestamp": "2024-10-28T16:00:00.000000",
  "request_id": "550e8400-e29b-41d4-a716-446655440000"
}
```

#### 错误响应
```json
{
  "success": false,
  "code": 1004,
  "message": "资源不存在",
  "data": null,
  "errors": {...},
  "timestamp": "2024-10-28T16:00:00.000000",
  "request_id": "550e8400-e29b-41d4-a716-446655440000"
}
```

### 错误码说明
- `0`: 操作成功
- `1000-1999`: 通用错误
- `2000-2999`: 用户相关错误
- `3000-3999`: 车型相关错误
- `4000-4999`: 二手车相关错误
- `5000-5999`: 新闻相关错误
- `6000-6999`: 数据库相关错误
- `7000-7999`: 缓存相关错误

### 认证方式
API使用JWT Bearer Token进行认证：
```
Authorization: Bearer <your-token>
```
    """,
    "version": "1.0.0",
    "terms_of_service": "https://example.com/terms/",
    "contact": {
        "name": "API支持",
        "url": "https://example.com/contact/",
        "email": "support@example.com",
    },
    "license_info": {
        "name": "MIT License",
        "url": "https://opensource.org/licenses/MIT",
    },
    "tags": TAGS_METADATA,
}

def get_openapi_schema(app) -> Dict[str, Any]:
    """获取自定义OpenAPI schema"""
    if app.openapi_schema:
        return app.openapi_schema
    
    from fastapi.openapi.utils import get_openapi
    
    openapi_schema = get_openapi(
        title=OPENAPI_CONFIG["title"],
        version=OPENAPI_CONFIG["version"],
        description=OPENAPI_CONFIG["description"],
        routes=app.routes,
        tags=OPENAPI_CONFIG["tags"],
    )
    
    # 添加响应示例
    openapi_schema["components"]["examples"] = RESPONSE_EXAMPLES
    
    # 添加通用响应模式
    openapi_schema["components"]["schemas"]["StandardResponse"] = {
        "type": "object",
        "properties": {
            "success": {"type": "boolean", "description": "请求是否成功"},
            "code": {"type": "integer", "description": "响应码"},
            "message": {"type": "string", "description": "响应消息"},
            "data": {"description": "响应数据"},
            "timestamp": {"type": "string", "format": "date-time", "description": "响应时间"},
            "request_id": {"type": "string", "description": "请求ID"}
        },
        "required": ["success", "code", "message", "timestamp"]
    }
    
    app.openapi_schema = openapi_schema
    return app.openapi_schema