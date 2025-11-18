from enum import Enum
from typing import Dict, Any
from pydantic import BaseModel
from datetime import datetime


class HealthStatus(Enum):
    """健康状态枚举"""
    HEALTHY = "healthy"
    UNHEALTHY = "unhealthy"


class HealthCheckResult(BaseModel):
    """健康检查结果模型"""
    status: str
    components: Dict[str, str]
    timestamp: str
    
    class Config:
        json_encoders = {
            datetime: lambda v: v.isoformat()
        }