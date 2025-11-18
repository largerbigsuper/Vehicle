"""健康检查相关接口"""

from datetime import datetime
from fastapi import APIRouter, Depends
from ..core.health import HealthChecker, HealthCheckResult
from ..dependencies import get_health_checker
from ..core.response_wrapper import api_response
from ..schemas.responses import SuccessResponse

router = APIRouter()

@router.get("/health", response_model=SuccessResponse[HealthCheckResult])
@api_response("健康检查完成")
async def health_check(
    health_checker: HealthChecker = Depends(get_health_checker)
):
    """增强的健康检查"""
    result = await health_checker.get_overall_health()
    return result

@router.get("/health/db")
@api_response("数据库健康检查完成")
async def database_health_check(
    health_checker: HealthChecker = Depends(get_health_checker)
):
    """数据库健康检查"""
    db_status = await health_checker.check_database()
    return {
        "component": "database",
        "status": db_status.value,
        "timestamp": datetime.utcnow().isoformat()
    }

@router.get("/health/redis")
@api_response("Redis健康检查完成")
async def redis_health_check(
    health_checker: HealthChecker = Depends(get_health_checker)
):
    """Redis健康检查"""
    redis_status = await health_checker.check_redis()
    return {
        "component": "redis", 
        "status": redis_status.value,
        "timestamp": datetime.utcnow().isoformat()
    }