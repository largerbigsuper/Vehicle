"""API版本管理模块"""

from enum import Enum
from typing import Dict, Any
from fastapi import Request


class APIVersion(Enum):
    """API版本枚举"""
    V1 = "v1"
    V2 = "v2"


def get_api_version(request: Request) -> APIVersion:
    """从请求路径中获取API版本"""
    path = request.url.path
    if "/api/v2/" in path:
        return APIVersion.V2
    elif "/api/v1/" in path:
        return APIVersion.V1
    else:
        # 默认版本
        return APIVersion.V1


def version_info() -> Dict[str, Any]:
    """获取版本信息"""
    return {
        "current_version": "v2",
        "supported_versions": ["v1", "v2"],
        "deprecated_versions": [],
        "version_info": {
            "v1": {
                "status": "stable",
                "description": "基础功能版本",
                "features": ["基础CRUD", "简单查询"]
            },
            "v2": {
                "status": "stable", 
                "description": "增强功能版本",
                "features": ["分页查询", "高级筛选", "设备管理", "Token刷新"]
            }
        }
    }