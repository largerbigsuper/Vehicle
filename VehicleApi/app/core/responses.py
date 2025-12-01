from datetime import datetime
from typing import Any, Dict, List, Optional, Generic, TypeVar
from pydantic import BaseModel, Field

T = TypeVar('T')

class BaseResponse(BaseModel):
    """基础响应模型"""
    success: bool = Field(True, description="请求是否成功")
    code: int = Field(0, description="响应代码")
    message: str = Field("操作成功", description="响应消息")
    timestamp: str = Field(default_factory=lambda: datetime.now().strftime('%Y-%m-%d %H:%M:%S'), description="响应时间")
    request_id: Optional[str] = Field(None, description="请求ID")

class SuccessResponse(BaseResponse, Generic[T]):
    """成功响应模型"""
    data: Optional[T] = Field(None, description="响应数据")

class PaginationInfo(BaseModel):
    """分页信息"""
    total: int = Field(..., description="总数量")
    page: int = Field(..., description="当前页码")
    size: int = Field(..., description="每页大小")
    pages: int = Field(..., description="总页数")

class PaginatedData(BaseModel, Generic[T]):
    """分页数据"""
    items: List[T] = Field(..., description="数据列表")
    pagination: PaginationInfo = Field(..., description="分页信息")

class PaginatedResponse(BaseResponse, Generic[T]):
    """分页响应模型"""
    data: PaginatedData[T] = Field(..., description="分页数据")

class ListResponse(BaseModel, Generic[T]):
    """列表响应模型"""
    items: List[T] = Field(..., description="数据列表")
    total: int = Field(..., description="总数量")
    skip: int = Field(0, description="跳过数量")
    limit: int = Field(20, description="限制数量")
    has_more: bool = Field(False, description="是否有更多数据")

# 通用响应类型
class CountResponse(BaseModel):
    """计数响应"""
    count: int = Field(..., description="数量")

class ErrorResponse(BaseResponse):
    """错误响应模型"""
    errors: Optional[Dict[str, Any]] = Field(None, description="错误详情")

# 辅助函数
def success_response(data: Any = None, message: str = "操作成功", request_id: str = None) -> Dict[str, Any]:
    """创建成功响应"""
    return {
        "success": True,
        "code": 0,
        "message": message,
        "data": data,
        "timestamp": datetime.now().strftime('%Y-%m-%d %H:%M:%S'),
        "request_id": request_id
    }

def paginated_response(
    items: List[Any], 
    total: int, 
    page: int, 
    size: int, 
    message: str = "查询成功", 
    request_id: str = None
) -> Dict[str, Any]:
    """创建分页响应"""
    pages = (total + size - 1) // size if size > 0 else 0
    
    return {
        "success": True,
        "code": 0,
        "message": message,
        "data": {
            "items": items,
            "pagination": {
                "total": total,
                "page": page,
                "size": size,
                "pages": pages
            }
        },
        "timestamp": datetime.now().strftime('%Y-%m-%d %H:%M:%S'),
        "request_id": request_id
    }

def error_response(
    code: int, 
    message: str, 
    errors: Dict[str, Any] = None, 
    request_id: str = None
) -> Dict[str, Any]:
    """创建错误响应"""
    return {
        "success": False,
        "code": code,
        "message": message,
        "data": None,
        "errors": errors,
        "timestamp": datetime.now().strftime('%Y-%m-%d %H:%M:%S'),
        "request_id": request_id
    }