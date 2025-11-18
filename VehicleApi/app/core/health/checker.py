from typing import Dict, Any
from datetime import datetime
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import text
import redis.asyncio as redis
from .models import HealthStatus


class HealthChecker:
    """增强的健康检查器"""
    
    def __init__(self, db: AsyncSession, redis_client: redis.Redis):
        self.db = db
        self.redis = redis_client
    
    async def check_database(self) -> HealthStatus:
        """检查数据库连接状态"""
        try:
            await self.db.execute(text("SELECT 1"))
            return HealthStatus.HEALTHY
        except Exception:
            return HealthStatus.UNHEALTHY
    
    async def check_redis(self) -> HealthStatus:
        """检查Redis连接状态"""
        try:
            await self.redis.ping()
            return HealthStatus.HEALTHY
        except Exception:
            return HealthStatus.UNHEALTHY
    
    async def get_overall_health(self) -> Dict[str, Any]:
        """获取整体健康状态"""
        db_status = await self.check_database()
        redis_status = await self.check_redis()
        
        all_healthy = all([
            db_status == HealthStatus.HEALTHY,
            redis_status == HealthStatus.HEALTHY
        ])
        
        return {
            'status': 'healthy' if all_healthy else 'unhealthy',
            'components': {
                'database': db_status.value,
                'redis': redis_status.value
            },
            'timestamp': datetime.utcnow().isoformat()
        }