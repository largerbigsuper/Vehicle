import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.core.exceptions import (
    BaseAPIException, ValidationException, AuthenticationException,
    PermissionException, ResourceNotFoundException, BusinessException
)
from app.core.error_codes import ErrorCode

client = TestClient(app)

class TestExceptionHandling:
    """测试异常处理机制"""
    
    def test_custom_api_exception(self):
        """测试自定义API异常"""
        exc = BaseAPIException(ErrorCode.USER_NOT_FOUND)
        assert exc.error_code == ErrorCode.USER_NOT_FOUND
        assert exc.status_code == 404
        assert exc.detail == ErrorCode.USER_NOT_FOUND.message
    
    def test_validation_exception(self):
        """测试验证异常"""
        field_errors = {"email": "邮箱格式错误", "password": "密码长度不足"}
        exc = ValidationException("数据验证失败", field_errors)
        assert exc.error_code == ErrorCode.VALIDATION_ERROR
        assert exc.field_errors == field_errors
        assert exc.status_code == 400
    
    def test_authentication_exception(self):
        """测试认证异常"""
        exc = AuthenticationException("令牌无效")
        assert exc.error_code == ErrorCode.UNAUTHORIZED
        assert exc.status_code == 401
        assert exc.detail == "令牌无效"
    
    def test_permission_exception(self):
        """测试权限异常"""
        exc = PermissionException("权限不足")
        assert exc.error_code == ErrorCode.PERMISSION_DENIED
        assert exc.status_code == 403
    
    def test_resource_not_found_exception(self):
        """测试资源不存在异常"""
        exc = ResourceNotFoundException("用户", 123)
        assert exc.error_code == ErrorCode.NOT_FOUND
        assert exc.status_code == 404
        assert "用户不存在: 123" in exc.detail
    
    def test_business_exception(self):
        """测试业务异常"""
        exc = BusinessException(ErrorCode.VEHICLE_SOLD, "车辆已售出")
        assert exc.error_code == ErrorCode.VEHICLE_SOLD
        assert exc.detail == "车辆已售出"
    
    def test_error_code_mapping(self):
        """测试错误码映射"""
        # 测试不同错误码的HTTP状态码映射
        test_cases = [
            (ErrorCode.UNAUTHORIZED, 401),
            (ErrorCode.PERMISSION_DENIED, 403),
            (ErrorCode.USER_NOT_FOUND, 404),
            (ErrorCode.VALIDATION_ERROR, 400),
            (ErrorCode.USER_ALREADY_EXISTS, 409),
            (ErrorCode.INTERNAL_ERROR, 500)
        ]
        
        for error_code, expected_status in test_cases:
            exc = BaseAPIException(error_code)
            assert exc.status_code == expected_status
    
    def test_global_exception_handler_response_format(self):
        """测试全局异常处理器的响应格式"""
        # 这里需要创建一个会抛出异常的测试端点
        # 由于当前没有这样的端点，我们测试健康检查端点的正常响应
        response = client.get("/health")
        assert response.status_code == 200
        
        # 测试不存在的端点（会触发404异常处理）
        response = client.get("/nonexistent")
        assert response.status_code == 404
        
        # 响应应该包含标准字段
        data = response.json()
        expected_fields = ["success", "code", "message", "data", "timestamp"]
        for field in expected_fields:
            assert field in data
        
        assert data["success"] is False
    
    def test_request_id_middleware(self):
        """测试请求ID中间件"""
        response = client.get("/health")
        assert "X-Request-ID" in response.headers
        
        # 请求ID应该是UUID格式
        request_id = response.headers["X-Request-ID"]
        assert len(request_id) == 36  # UUID长度
        assert request_id.count("-") == 4  # UUID包含4个连字符

class TestErrorCodes:
    """测试错误码"""
    
    def test_error_code_structure(self):
        """测试错误码结构"""
        assert ErrorCode.SUCCESS.code == 0
        assert ErrorCode.SUCCESS.message == "操作成功"
        
        assert ErrorCode.USER_NOT_FOUND.code == 2001
        assert ErrorCode.USER_NOT_FOUND.message == "用户不存在"
    
    def test_error_code_ranges(self):
        """测试错误码范围"""
        # 通用错误 1000-1999
        assert 1000 <= ErrorCode.INTERNAL_ERROR.code <= 1999
        
        # 用户相关错误 2000-2999
        assert 2000 <= ErrorCode.USER_NOT_FOUND.code <= 2999
        
        # 车型相关错误 3000-3999
        assert 3000 <= ErrorCode.VEHICLE_NOT_FOUND.code <= 3999
        
        # 二手车相关错误 4000-4999
        assert 4000 <= ErrorCode.SECOND_HAND_NOT_FOUND.code <= 4999
        
        # 新闻相关错误 5000-5999
        assert 5000 <= ErrorCode.NEWS_NOT_FOUND.code <= 5999
        
        # 数据库相关错误 6000-6999
        assert 6000 <= ErrorCode.DATABASE_ERROR.code <= 6999
        
        # 缓存相关错误 7000-7999
        assert 7000 <= ErrorCode.CACHE_ERROR.code <= 7999