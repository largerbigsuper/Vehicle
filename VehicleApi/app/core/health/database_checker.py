from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import text
from .models import HealthStatus


class DatabaseHealthChecker:
    """数据库健康检查器"""
    
    def __init__(self, db: AsyncSession):
        self.db = db
    
    async def check(self) -> HealthStatus:
        """检查数据库连接状态"""
        try:
            await self.db.execute(text("SELECT 1"))
            return HealthStatus.HEALTHY
        except Exception:
            return HealthStatus.UNHEALTHY