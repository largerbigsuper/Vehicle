"""统一服务依赖注入模块"""

# 第三方库
from fastapi import Depends
from sqlalchemy.ext.asyncio import AsyncSession

# 本地应用
from .database import get_async_db
from .core.cache import get_redis
from .core.health import HealthChecker
from .services.auth import AuthService
from .services.article import ArticleService
from .services.maintenance_guide import MaintenanceGuideService
from .services.modification_knowledge import ModificationKnowledgeService
from .services.news import NewsService
from .services.permission import PermissionService
from .services.role import RoleService
from .services.second_hand_vehicle import SecondHandVehicleService
from .services.brand import BrandService
from .services.user import UserService
from .services.vehicle import VehicleService

# 用户相关服务
def get_user_service(db: AsyncSession = Depends(get_async_db)) -> UserService:
    """获取用户服务实例"""
    return UserService(db)

def get_auth_service(db: AsyncSession = Depends(get_async_db)) -> AuthService:
    """获取认证服务实例"""
    return AuthService(db)

# 权限相关服务
def get_role_service(db: AsyncSession = Depends(get_async_db)) -> RoleService:
    """获取角色服务实例"""
    return RoleService(db)

def get_permission_service(db: AsyncSession = Depends(get_async_db)) -> PermissionService:
    """获取权限服务实例"""
    return PermissionService(db)

# 车辆相关服务
def get_vehicle_service(db: AsyncSession = Depends(get_async_db)) -> VehicleService:
    """获取车辆服务实例"""
    return VehicleService(db)

def get_second_hand_vehicle_service(db: AsyncSession = Depends(get_async_db)) -> SecondHandVehicleService:
    """获取二手车服务实例"""
    return SecondHandVehicleService(db)

def get_brand_service(db: AsyncSession = Depends(get_async_db)) -> BrandService:
    """获取品牌服务实例"""
    return BrandService(db)

# 内容相关服务
def get_news_service(db: AsyncSession = Depends(get_async_db)) -> NewsService:
    """获取新闻服务实例"""
    return NewsService(db)

def get_maintenance_guide_service(db: AsyncSession = Depends(get_async_db)) -> MaintenanceGuideService:
    """获取维护指南服务实例"""
    return MaintenanceGuideService(db)

def get_modification_knowledge_service(db: AsyncSession = Depends(get_async_db)) -> ModificationKnowledgeService:
    """获取改装知识服务实例"""
    return ModificationKnowledgeService(db)

def get_article_service(db: AsyncSession = Depends(get_async_db)) -> ArticleService:
    """获取文章服务实例"""
    return ArticleService(db)

# 健康检查服务
async def get_health_checker(
    db: AsyncSession = Depends(get_async_db)
) -> HealthChecker:
    """获取健康检查器实例"""
    redis_client = await get_redis()
    return HealthChecker(db, redis_client)