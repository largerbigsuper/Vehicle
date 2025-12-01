"""健康检查相关接口"""

from datetime import datetime
from fastapi import APIRouter, Depends
from ..core.health import DatabaseHealthChecker, RedisHealthChecker, HealthStatus
from ..core.dependencies import get_async_db, get_redis
from ..core.handlers.response_wrapper import api_response
from ..core.responses import SuccessResponse

router = APIRouter()

@router.get("/health")
@api_response("健康检查完成")
async def health_check(
    db = Depends(get_async_db),
    redis = Depends(get_redis)
):
    """整体健康检查"""
    db_checker = DatabaseHealthChecker(db)
    redis_checker = RedisHealthChecker(redis)
    
    db_status = await db_checker.check()
    redis_status = await redis_checker.check()
    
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

@router.get("/health/db")
@api_response("数据库健康检查完成")
async def database_health_check(
    db = Depends(get_async_db)
):
    """数据库健康检查"""
    db_checker = DatabaseHealthChecker(db)
    db_status = await db_checker.check()
    return {
        "component": "database",
        "status": db_status.value,
        "timestamp": datetime.utcnow().isoformat()
    }

@router.get("/health/redis")
@api_response("Redis健康检查完成")
async def redis_health_check(
    redis = Depends(get_redis)
):
    """Redis健康检查"""
    redis_checker = RedisHealthChecker(redis)
    redis_status = await redis_checker.check()
    return {
        "component": "redis", 
        "status": redis_status.value,
        "timestamp": datetime.utcnow().isoformat()
    }