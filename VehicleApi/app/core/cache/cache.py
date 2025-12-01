# 标准库
import hashlib
import json
import logging
import pickle
from functools import wraps
from typing import Any, Optional, Callable, Union

# 第三方库
import aioredis

# 本地应用
from ...config import settings

logger = logging.getLogger(__name__)

# Redis连接池
_redis_pool: Optional[aioredis.ConnectionPool] = None

async def get_redis() -> aioredis.Redis:
    """获取Redis连接"""
    global _redis_pool
    if _redis_pool is None:
        _redis_pool = aioredis.ConnectionPool.from_url(
            settings.redis_url,
            password=settings.redis_password,
            max_connections=settings.redis_max_connections,
            decode_responses=False
        )
    return aioredis.Redis(connection_pool=_redis_pool)

def generate_cache_key(prefix: str, *args, **kwargs) -> str:
    """生成缓存键"""
    key_data = f"{prefix}:{str(args)}:{str(sorted(kwargs.items()))}"
    return hashlib.md5(key_data.encode()).hexdigest()

def cache_result(prefix: str, expire: int = None):
    """缓存装饰器"""
    if expire is None:
        expire = settings.cache_expire_time
        
    def decorator(func: Callable) -> Callable:
        @wraps(func)
        async def wrapper(*args, **kwargs) -> Any:
            redis = await get_redis()
            cache_key = generate_cache_key(prefix, *args, **kwargs)
            
            try:
                # 尝试从缓存获取
                cached_data = await redis.get(cache_key)
                if cached_data:
                    logger.debug(f"Cache hit for key: {cache_key}")
                    return pickle.loads(cached_data)
                
                # 执行函数并缓存结果
                result = await func(*args, **kwargs)
                
                # 将结果存入Redis
                serialized_result = pickle.dumps(result)
                await redis.setex(cache_key, expire, serialized_result)
                
                logger.debug(f"Cache set for key: {cache_key}")
                return result
                
            except Exception as e:
                logger.error(f"Cache error: {e}")
                # 缓存失败时直接执行函数
                return await func(*args, **kwargs)
        
        return wrapper
    return decorator

async def invalidate_cache(prefix: str):
    """清除指定前缀的缓存"""
    redis = await get_redis()
    try:
        # 查找匹配的键
        pattern = f"*{prefix}*"
        keys = await redis.keys(pattern)
        
        if keys:
            await redis.delete(*keys)
            logger.debug(f"Invalidated {len(keys)} cache entries with prefix: {prefix}")
    except Exception as e:
        logger.error(f"Cache invalidation error: {e}")

async def clear_all_cache():
    """清除所有缓存"""
    redis = await get_redis()
    try:
        await redis.flushdb()
        logger.debug("All cache cleared")
    except Exception as e:
        logger.error(f"Cache clear error: {e}")

class CacheManager:
    """缓存管理器"""
    
    @staticmethod
    async def get(key: str) -> Optional[Any]:
        """获取缓存值"""
        redis = await get_redis()
        try:
            data = await redis.get(key)
            return pickle.loads(data) if data else None
        except Exception as e:
            logger.error(f"Cache get error: {e}")
            return None
    
    @staticmethod
    async def set(key: str, value: Any, expire: int = None):
        """设置缓存值"""
        if expire is None:
            expire = settings.cache_expire_time
            
        redis = await get_redis()
        try:
            serialized_value = pickle.dumps(value)
            await redis.setex(key, expire, serialized_value)
        except Exception as e:
            logger.error(f"Cache set error: {e}")
    
    @staticmethod
    async def delete(key: str):
        """删除缓存"""
        redis = await get_redis()
        try:
            await redis.delete(key)
        except Exception as e:
            logger.error(f"Cache delete error: {e}")
    
    @staticmethod
    async def exists(key: str) -> bool:
        """检查缓存是否存在"""
        redis = await get_redis()
        try:
            return await redis.exists(key) > 0
        except Exception as e:
            logger.error(f"Cache exists error: {e}")
            return False

async def close_redis():
    """关闭Redis连接"""
    global _redis_pool
    if _redis_pool:
        await _redis_pool.disconnect()