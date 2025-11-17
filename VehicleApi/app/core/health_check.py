import asyncio
import logging
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import text
import redis.asyncio as redis
from ..database import get_async_db
from ..config import settings

logger = logging.getLogger(__name__)

async def check_database() -> bool:
    """检查数据库连接"""
    try:
        async for db in get_async_db():
            result = await db.execute(text("SELECT 1"))
            result.scalar()
            logger.info("✓ 数据库连接正常")
            return True
    except Exception as e:
        logger.error(f"✗ 数据库连接失败: {str(e)}")
        return False

async def check_redis() -> bool:
    """检查Redis连接"""
    try:
        redis_client = redis.from_url(settings.redis_url)
        await redis_client.ping()
        await redis_client.close()
        logger.info("✓ Redis连接正常")
        return True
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