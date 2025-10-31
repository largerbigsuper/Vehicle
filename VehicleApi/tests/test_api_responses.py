import pytest
from fastapi.testclient import TestClient
from app.main import app
# ResponseWrapper removed - using decorators instead
from app.schemas.responses import success_response, error_response, paginated_response

client = TestClient(app)

class TestAPIResponseStandardization:
    """测试API响应标准化"""
    
    def test_root_endpoint_response_format(self):
        """测试根端点响应格式"""
        response = client.get("/")
        assert response.status_code == 200
        
        data = response.json()
        
        # 检查标准响应字段
        required_fields = ["success", "code", "message", "data", "timestamp", "request_id"]
        for field in required_fields:
            assert field in data, f"Missing field: {field}"
        
        # 检查响应值
        assert data["success"] is True
        assert data["code"] == 0
        assert "API服务正在运行" in data["message"]
        assert data["data"] is not None
        assert "name" in data["data"]
        assert "version" in data["data"]
    
    def test_health_endpoint_response_format(self):
        """测试健康检查端点响应格式"""
        response = client.get("/health")
        assert response.status_code == 200
        
        data = response.json()
        
        # 检查标准响应字段
        assert data["success"] is True
        assert data["code"] == 0
        assert "服务健康" in data["message"]
        assert "status" in data["data"]
        assert data["data"]["status"] == "healthy"
    
    def test_request_id_in_response(self):
        """测试响应中包含请求ID"""
        response = client.get("/health")
        
        # 检查响应头中的请求ID
        assert "X-Request-ID" in response.headers
        
        # 检查响应体中的请求ID
        data = response.json()
        assert "request_id" in data
        assert data["request_id"] == response.headers["X-Request-ID"]
    
    def test_error_response_format(self):
        """测试错误响应格式"""
        # 访问不存在的端点
        response = client.get("/nonexistent")
        assert response.status_code == 404
        
        data = response.json()
        
        # 检查错误响应字段
        assert data["success"] is False
        assert isinstance(data["code"], int)
        assert data["code"] != 0
        assert isinstance(data["message"], str)
        assert data["data"] is None
    
    # ResponseWrapper tests removed - using decorators instead
    

    


class TestResponseHelpers:
    """测试响应辅助函数"""
    
    def test_success_response_helper(self):
        """测试成功响应辅助函数"""
        data = {"test": "data"}
        response = success_response(
            data=data,
            message="测试成功",
            request_id="helper-123"
        )
        
        assert response["success"] is True
        assert response["code"] == 0
        assert response["message"] == "测试成功"
        assert response["data"] == data
        assert response["request_id"] == "helper-123"
        assert "timestamp" in response
    
    def test_error_response_helper(self):
        """测试错误响应辅助函数"""
        errors = {"field": "error message"}
        response = error_response(
            code=1001,
            message="测试错误",
            errors=errors,
            request_id="helper-456"
        )
        
        assert response["success"] is False
        assert response["code"] == 1001
        assert response["message"] == "测试错误"
        assert response["data"] is None
        assert response["errors"] == errors
        assert response["request_id"] == "helper-456"
    
    def test_paginated_response_helper(self):
        """测试分页响应辅助函数"""
        items = [{"id": 1}, {"id": 2}, {"id": 3}]
        response = paginated_response(
            items=items,
            total=50,
            page=2,
            size=10,
            message="分页查询成功",
            request_id="helper-789"
        )
        
        assert response["success"] is True
        assert response["code"] == 0
        assert response["message"] == "分页查询成功"
        assert response["data"]["items"] == items
        assert response["data"]["total"] == 50
        assert response["data"]["page"] == 2
        assert response["data"]["size"] == 10
        assert response["data"]["pages"] == 5
        assert response["request_id"] == "helper-789"

class TestAPIDocumentation:
    """测试API文档"""
    
    def test_openapi_schema_available(self):
        """测试OpenAPI schema可用"""
        response = client.get("/openapi.json")
        assert response.status_code == 200
        
        schema = response.json()
        
        # 检查基本信息
        assert "info" in schema
        assert schema["info"]["title"] == "懂摩帝 API"
        assert schema["info"]["version"] == "1.0.0"
        
        # 检查标签
        assert "tags" in schema
        tag_names = [tag["name"] for tag in schema["tags"]]
        expected_tags = ["vehicles", "users", "news", "second-hand", "modification", "maintenance", "auth"]
        for tag in expected_tags:
            assert tag in tag_names
    
    def test_docs_page_accessible(self):
        """测试文档页面可访问"""
        response = client.get("/docs")
        assert response.status_code == 200
        assert "text/html" in response.headers["content-type"]
    
    def test_redoc_page_accessible(self):
        """测试ReDoc页面可访问"""
        response = client.get("/redoc")
        assert response.status_code == 200
        assert "text/html" in response.headers["content-type"]