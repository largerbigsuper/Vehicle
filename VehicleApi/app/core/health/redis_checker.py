import redis.asyncio as redis
from .models import HealthStatus


class RedisHealthChecker:
    """Redis健康检查器"""
    
    def __init__(self, redis_client: redis.Redis):
        self.redis = redis_client
    
    async def check(self) -> HealthStatus:
        """检查Redis连接状态"""
        try:
            await self.redis.ping()
            return HealthStatus.HEALTHY
        except Exception:
            return HealthStatus.UNHEALTHY