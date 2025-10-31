from typing import Any, Dict, Generic, List, Optional, TypeVar, Union
from pydantic import BaseModel, Field
from datetime import datetime

DataType = TypeVar('DataType')

class BaseResponse(BaseModel, Generic[DataType]):
    """统一响应基类"""
    
    success: bool = Field(description="请求是否成功")
    code: int = Field(description="错误码")
    message: str = Field(description="响应消息")
    data: Optional[DataType] = Field(default=None, description="响应数据")
    timestamp: datetime = Field(default_factory=datetime.now, description="响应时间")
    request_id: Optional[str] = Field(default=None, description="请求ID")

class SuccessResponse(BaseResponse[DataType]):
    """成功响应"""
    
    success: bool = True
    code: int = 0
    message: str = "操作成功"

class ErrorResponse(BaseResponse[None]):
    """错误响应"""
    
    success: bool = False
    data: None = None
    errors: Optional[Dict[str, Any]] = Field(default=None, description="详细错误信息")

class ValidationErrorResponse(ErrorResponse):
    """验证错误响应"""
    
    field_errors: Optional[Dict[str, List[str]]] = Field(default=None, description="字段验证错误")

class PaginatedData(BaseModel, Generic[DataType]):
    """分页数据"""
    
    items: List[DataType] = Field(description="数据列表")
    total: int = Field(description="总数量")
    page: int = Field(description="当前页码")
    size: int = Field(description="每页大小")
    pages: int = Field(description="总页数")

class PaginatedResponse(SuccessResponse[PaginatedData[DataType]]):
    """分页响应"""
    pass

class ListResponse(SuccessResponse[List[DataType]]):
    """列表响应"""
    pass

class DetailResponse(SuccessResponse[DataType]):
    """详情响应"""
    pass

class CreateResponse(SuccessResponse[DataType]):
    """创建响应"""
    pass

class UpdateResponse(SuccessResponse[DataType]):
    """更新响应"""
    pass

class DeleteResponse(SuccessResponse[None]):
    """删除响应"""
    pass

# 响应工厂函数
def success_response(
    data: Any = None,
    message: str = "操作成功",
    request_id: str = None
) -> Dict[str, Any]:
    """创建成功响应"""
    return {
        "success": True,
        "code": 0,
        "message": message,
        "data": data,
        "timestamp": datetime.now(),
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
        "timestamp": datetime.now(),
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
    
    return success_response(
        data={
            "items": items,
            "total": total,
            "page": page,
            "size": size,
            "pages": pages
        },
        message=message,
        request_id=request_id
    )