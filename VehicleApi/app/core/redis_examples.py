"""Redis缓存使用示例"""

from typing import List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from .cache import cache_result, CacheManager, invalidate_cache
from ..models.vehicle_model import VehicleModel

class VehicleCacheService:
    """车型缓存服务示例"""
    
    @staticmethod
    @cache_result("popular_vehicles", expire=600)  # 缓存10分钟
    async def get_popular_vehicles(db: AsyncSession, limit: int = 10) -> List[VehicleModel]:
        """获取热门车型（带缓存）"""
        from sqlalchemy import select
        query = select(VehicleModel).limit(limit)
        result = await db.execute(query)
        return list(result.scalars().all())
    
    @staticmethod
    @cache_result("vehicle_stats", expire=1800)  # 缓存30分钟
    async def get_vehicle_statistics(db: AsyncSession) -> dict:
        """获取车型统计信息（带缓存）"""
        from sqlalchemy import select, func
        
        # 统计各品牌车型数量
        brand_stats = await db.execute(
            select(VehicleModel.brand, func.count(VehicleModel.model_id))
            .group_by(VehicleModel.brand)
        )
        
        # 统计各类型车型数量
        type_stats = await db.execute(
            select(VehicleModel.type, func.count(VehicleModel.model_id))
            .group_by(VehicleModel.type)
        )
        
        return {
            "brand_stats": dict(brand_stats.all()),
            "type_stats": dict(type_stats.all()),
            "total_models": await db.scalar(select(func.count(VehicleModel.model_id)))
        }
    
    @staticmethod
    async def invalidate_vehicle_cache():
        """清除车型相关缓存"""
        await invalidate_cache("popular_vehicles")
        await invalidate_cache("vehicle_stats")
        await invalidate_cache("vehicle_model")

class UserSessionCache:
    """用户会话缓存示例"""
    
    @staticmethod
    async def set_user_session(user_id: int, session_data: dict, expire: int = 3600):
        """设置用户会话缓存"""
        cache_key = f"user_session:{user_id}"
        await CacheManager.set(cache_key, session_data, expire=expire)
    
    @staticmethod
    async def get_user_session(user_id: int) -> Optional[dict]:
        """获取用户会话缓存"""
        cache_key = f"user_session:{user_id}"
        return await CacheManager.get(cache_key)
    
    @staticmethod
    async def delete_user_session(user_id: int):
        """删除用户会话缓存"""
        cache_key = f"user_session:{user_id}"
        await CacheManager.delete(cache_key)
    
    @staticmethod
    async def extend_user_session(user_id: int, expire: int = 3600):
        """延长用户会话"""
        session_data = await UserSessionCache.get_user_session(user_id)
        if session_data:
            await UserSessionCache.set_user_session(user_id, session_data, expire)

class SearchCache:
    """搜索结果缓存示例"""
    
    @staticmethod
    async def cache_search_result(query: str, results: List[dict], expire: int = 300):
        """缓存搜索结果"""
        cache_key = f"search:{hash(query)}"
        await CacheManager.set(cache_key, results, expire=expire)
    
    @staticmethod
    async def get_cached_search(query: str) -> Optional[List[dict]]:
        """获取缓存的搜索结果"""
        cache_key = f"search:{hash(query)}"
        return await CacheManager.get(cache_key)
    
    @staticmethod
    async def invalidate_search_cache():
        """清除搜索缓存"""
        await invalidate_cache("search")