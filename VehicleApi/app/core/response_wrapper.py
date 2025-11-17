# 标准库
from functools import wraps
from typing import Any, Callable, Dict, Optional
from datetime import datetime

# 第三方库
from fastapi import Request
from fastapi.responses import JSONResponse
from fastapi.encoders import jsonable_encoder

# 本地应用
from ..schemas.responses import success_response, paginated_response

def format_datetime_in_data(data):
    """递归格式化数据中的datetime字段"""
    if isinstance(data, datetime):
        return data.strftime('%Y-%m-%d %H:%M:%S')
    elif isinstance(data, dict):
        return {k: format_datetime_in_data(v) for k, v in data.items()}
    elif isinstance(data, list):
        return [format_datetime_in_data(item) for item in data]
    return data

def api_response(message: str = "操作成功"):
    """API响应装饰器"""
    def decorator(func: Callable) -> Callable:
        @wraps(func)
        async def async_wrapper(*args, **kwargs) -> JSONResponse:
            # 查找Request对象
            request = None
            for arg in args:
                if isinstance(arg, Request):
                    request = arg
                    break
            for value in kwargs.values():
                if isinstance(value, Request):
                    request = value
                    break
            
            request_id = getattr(request.state, 'request_id', None) if request else None
            
            try:
                result = await func(*args, **kwargs)
                
                # 如果已经是JSONResponse，直接返回
                if isinstance(result, JSONResponse):
                    return result
                
                # 包装成功响应
                return JSONResponse(
                    content=jsonable_encoder(success_response(
                        data=format_datetime_in_data(result),
                        message=message,
                        request_id=request_id
                    ))
                )
            except Exception as e:
                # 异常由全局异常处理器处理
                raise
        return async_wrapper
    return decorator

def paginated_api_response(message: str = "查询成功"):
    """分页API响应装饰器"""
    def decorator(func: Callable) -> Callable:
        @wraps(func)
        async def async_wrapper(*args, **kwargs) -> JSONResponse:
            request = None
            for arg in args:
                if isinstance(arg, Request):
                    request = arg
                    break
            for value in kwargs.values():
                if isinstance(value, Request):
                    request = value
                    break
            
            request_id = getattr(request.state, 'request_id', None) if request else None
            
            try:
                result = await func(*args, **kwargs)
                
                if isinstance(result, JSONResponse):
                    return result
                
                # 检查是否是分页结果
                if isinstance(result, dict) and "items" in result:
                    return JSONResponse(
                        content=jsonable_encoder(paginated_response(
                            items=format_datetime_in_data(result["items"]),
                            total=result["total"],
                            page=result["page"],
                            size=result["size"],
                            message=message,
                            request_id=request_id
                        ))
                    )
                
                # 普通响应
                return JSONResponse(
                    content=jsonable_encoder(success_response(
                        data=format_datetime_in_data(result),
                        message=message,
                        request_id=request_id
                    ))
                )
            except Exception as e:
                raise
        return async_wrapper
    return decorator