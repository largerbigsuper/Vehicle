"""健康检查器测试"""

import pytest
from unittest.mock import AsyncMock, Mock
from app.core.health import HealthChecker, HealthStatus


class TestHealthChecker:
    """健康检查器测试类"""
    
    @pytest.fixture
    def mock_db(self):
        """模拟数据库会话"""
        db = AsyncMock()
        return db
    
    @pytest.fixture
    def mock_redis(self):
        """模拟Redis客户端"""
        redis = AsyncMock()
        return redis
    
    @pytest.fixture
    def health_checker(self, mock_db, mock_redis):
        """健康检查器实例"""
        return HealthChecker(mock_db, mock_redis)
    
    async def test_check_database_healthy(self, health_checker, mock_db):
        """测试数据库健康检查 - 正常情况"""
        mock_db.execute.return_value = Mock()
        
        result = await health_checker.check_database()
        
        assert result == HealthStatus.HEALTHY
        mock_db.execute.assert_called_once()
    
    async def test_check_database_unhealthy(self, health_checker, mock_db):
        """测试数据库健康检查 - 异常情况"""
        mock_db.execute.side_effect = Exception("Database error")
        
        result = await health_checker.check_database()
        
        assert result == HealthStatus.UNHEALTHY
    
    async def test_check_redis_healthy(self, health_checker, mock_redis):
        """测试Redis健康检查 - 正常情况"""
        mock_redis.ping.return_value = True
        
        result = await health_checker.check_redis()
        
        assert result == HealthStatus.HEALTHY
        mock_redis.ping.assert_called_once()
    
    async def test_check_redis_unhealthy(self, health_checker, mock_redis):
        """测试Redis健康检查 - 异常情况"""
        mock_redis.ping.side_effect = Exception("Redis error")
        
        result = await health_checker.check_redis()
        
        assert result == HealthStatus.UNHEALTHY
    
    async def test_get_overall_health_all_healthy(self, health_checker, mock_db, mock_redis):
        """测试整体健康检查 - 全部正常"""
        mock_db.execute.return_value = Mock()
        mock_redis.ping.return_value = True
        
        result = await health_checker.get_overall_health()
        
        assert result["status"] == "healthy"
        assert result["components"]["database"] == "healthy"
        assert result["components"]["redis"] == "healthy"
        assert "timestamp" in result
    
    async def test_get_overall_health_partial_unhealthy(self, health_checker, mock_db, mock_redis):
        """测试整体健康检查 - 部分异常"""
        mock_db.execute.return_value = Mock()
        mock_redis.ping.side_effect = Exception("Redis error")
        
        result = await health_checker.get_overall_health()
        
        assert result["status"] == "unhealthy"
        assert result["components"]["database"] == "healthy"
        assert result["components"]["redis"] == "unhealthy"