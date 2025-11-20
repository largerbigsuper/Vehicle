# 标准库
from typing import Any, Dict, Optional

# 第三方库
from fastapi import HTTPException

# 本地应用
from .error_codes import ErrorCode

class BaseAPIException(HTTPException):
    """API异常基类"""
    
    def __init__(
        self,
        error_code: ErrorCode,
        detail: Optional[str] = None,
        headers: Optional[Dict[str, Any]] = None
    ):
        self.error_code = error_code
        super().__init__(
            status_code=self._get_http_status_code(),
            detail=detail or error_code.message,
            headers=headers
        )
    
    def _get_http_status_code(self) -> int:
        """根据错误码映射HTTP状态码"""
        code_ranges = {
            (1002, 1003, 2003, 2004, 2005): 401,  # Unauthorized
            (2006,): 403,  # Forbidden
            (1004, 2001, 3001, 4001, 5001): 404,  # Not Found
            (1005,): 405,  # Method Not Allowed
            (1001, 1006, 3003, 4002): 400,  # Bad Request
            (2002, 3002, 6002): 409,  # Conflict
        }
        
        for codes, status in code_ranges.items():
            if self.error_code.code in codes:
                return status
        return 500  # Internal Server Error

class ValidationException(BaseAPIException):
    """数据验证异常"""
    
    def __init__(self, detail: str = None, field_errors: Dict[str, str] = None):
        self.field_errors = field_errors or {}
        super().__init__(ErrorCode.VALIDATION_ERROR, detail)

class AuthenticationException(BaseAPIException):
    """认证异常"""
    
    def __init__(self, detail: str = None):
        super().__init__(ErrorCode.UNAUTHORIZED, detail)

class PermissionException(BaseAPIException):
    """权限异常"""
    
    def __init__(self, detail: str = None):
        super().__init__(ErrorCode.PERMISSION_DENIED, detail)

class ResourceNotFoundException(BaseAPIException):
    """资源不存在异常"""
    
    def __init__(self, resource_type: str = "资源", resource_id: Any = None):
        detail = f"{resource_type}不存在"
        if resource_id:
            detail += f": {resource_id}"
        super().__init__(ErrorCode.NOT_FOUND, detail)

class BusinessException(BaseAPIException):
    """业务逻辑异常"""
    
    def __init__(self, error_code: ErrorCode, detail: str = None):
        super().__init__(error_code, detail)

class DatabaseException(BaseAPIException):
    """数据库异常"""
    
    def __init__(self, detail: str = None):
        super().__init__(ErrorCode.DATABASE_ERROR, detail)

class CacheException(BaseAPIException):
    """缓存异常"""
    
    def __init__(self, detail: str = None):
        super().__init__(ErrorCode.CACHE_ERROR, detail)

# 别名导出，保持向后兼容
AuthenticationError = AuthenticationException
ValidationError = ValidationException
NotFoundError = ResourceNotFoundException
PermissionError = PermissionException