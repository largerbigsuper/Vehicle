"""
全局异常处理器
"""
import logging
from typing import Dict, Any
from fastapi import Request, HTTPException
from fastapi.responses import JSONResponse
from fastapi.exceptions import RequestValidationError
from starlette.exceptions import HTTPException as StarletteHTTPException

from ..exceptions import BaseAPIException
from ..error_codes import ErrorCode

logger = logging.getLogger(__name__)

async def base_api_exception_handler(request: Request, exc: BaseAPIException) -> JSONResponse:
    """处理自定义API异常"""
    logger.warning(f"API Exception: {exc.error_code.code} - {exc.detail}")
    
    return JSONResponse(
        status_code=exc.status_code,
        content={
            "success": False,
            "error_code": exc.error_code.code,
            "message": exc.detail,
            "data": None,
            "timestamp": getattr(request.state, "timestamp", ""),
            "request_id": getattr(request.state, "request_id", "")
        }
    )

async def http_exception_handler(request: Request, exc: HTTPException) -> JSONResponse:
    """处理HTTP异常"""
    logger.warning(f"HTTP Exception: {exc.status_code} - {exc.detail}")
    
    return JSONResponse(
        status_code=exc.status_code,
        content={
            "success": False,
            "error_code": exc.status_code,
            "message": exc.detail,
            "data": None,
            "timestamp": getattr(request.state, "timestamp", ""),
            "request_id": getattr(request.state, "request_id", "")
        }
    )

async def validation_exception_handler(request: Request, exc: RequestValidationError) -> JSONResponse:
    """处理请求验证异常"""
    logger.warning(f"Validation Error: {exc.errors()}")
    
    # 格式化验证错误
    errors = []
    for error in exc.errors():
        field = ".".join(str(loc) for loc in error["loc"][1:])  # 跳过'body'
        errors.append({
            "field": field,
            "message": error["msg"],
            "type": error["type"]
        })
    
    return JSONResponse(
        status_code=400,
        content={
            "success": False,
            "error_code": ErrorCode.VALIDATION_ERROR.code,
            "message": "数据验证失败",
            "data": {"errors": errors},
            "timestamp": getattr(request.state, "timestamp", ""),
            "request_id": getattr(request.state, "request_id", "")
        }
    )

async def general_exception_handler(request: Request, exc: Exception) -> JSONResponse:
    """处理通用异常"""
    logger.error(f"Unhandled Exception: {type(exc).__name__}: {str(exc)}", exc_info=True)
    
    return JSONResponse(
        status_code=500,
        content={
            "success": False,
            "error_code": ErrorCode.INTERNAL_ERROR.code,
            "message": "内部服务器错误",
            "data": None,
            "timestamp": getattr(request.state, "timestamp", ""),
            "request_id": getattr(request.state, "request_id", "")
        }
    )

def register_exception_handlers(app):
    """注册异常处理器"""
    app.add_exception_handler(BaseAPIException, base_api_exception_handler)
    app.add_exception_handler(HTTPException, http_exception_handler)
    app.add_exception_handler(StarletteHTTPException, http_exception_handler)
    app.add_exception_handler(RequestValidationError, validation_exception_handler)
    app.add_exception_handler(Exception, general_exception_handler)