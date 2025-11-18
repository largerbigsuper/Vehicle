import asyncio
import logging
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import text
import redis.asyncio as redis
from ..database import get_async_db
from ..config import settings
from .health import HealthChecker, HealthStatus
from .cache import get_redis

logger = logging.getLogger(__name__)

async def check_database() -> bool:
    """检查数据库连接（向后兼容）"""
    try:
        async for db in get_async_db():
            redis_client = await get_redis()
            health_checker = HealthChecker(db, redis_client)
            status = await health_checker.check_database()
            is_healthy = status == HealthStatus.HEALTHY
            
            if is_healthy:
                logger.info("✓ 数据库连接正常")
            else:
                logger.error("✗ 数据库连接失败")
            
            return is_healthy
    except Exception as e:
        logger.error(f"✗ 数据库连接失败: {str(e)}")
        return False

async def check_redis() -> bool:
    """检查Redis连接（向后兼容）"""
    try:
        async for db in get_async_db():
            redis_client = await get_redis()
            health_checker = HealthChecker(db, redis_client)
            status = await health_checker.check_redis()
            is_healthy = status == HealthStatus.HEALTHY
            
            if is_healthy:
                logger.info("✓ Redis连接正常")
            else:
                logger.error("✗ Redis连接失败")
            
            return is_healthy
    except Exception as e:
        logger.error(f"✗ Redis连接失败: {str(e)}")
        return False

async def startup_health_check() -> bool:
    """启动时健康检查"""
    logger.info("正在检查服务依赖...")
    
    # 检查数据库
    db_ok = await check_database()
    
    # 检查Redis
    redis_ok = await check_redis()
    
    if db_ok and redis_ok:
        logger.info("✓ 所有服务依赖检查通过")
        return True
    else:
        logger.error("✗ 服务依赖检查失败，请检查数据库和Redis服务")
        return False