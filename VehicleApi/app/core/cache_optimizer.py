"""
缓存优化器
"""
import json
import pickle
import hashlib
from typing import Any, Optional, Callable, Dict, List
from datetime import datetime, timedelta
from functools import wraps
import redis.asyncio as redis

class CacheOptimizer:
    """缓存优化器"""
    
    def __init__(self, redis_client: redis.Redis):
        self.redis = redis_client
        self.hit_count = 0
        self.miss_count = 0
        self.cache_stats: Dict[str, Dict[str, Any]] = {}
    
    def _generate_cache_key(self, prefix: str, *args, **kwargs) -> str:
        """生成缓存键"""
        # 创建参数的哈希值
        params_str = json.dumps([args, sorted(kwargs.items())], default=str, sort_keys=True)
        params_hash = hashlib.md5(params_str.encode()).hexdigest()[:8]
        return f"{prefix}:{params_hash}"
    
    async def get_or_set(
        self, 
        key: str, 
        factory: Callable, 
        ttl: int = 3600,
        use_pickle: bool = True
    ) -> Any:
        """获取缓存或设置缓存"""
        try:
            # 尝试从缓存获取
            cached_data = await self.redis.get(key)
            if cached_data:
                self.hit_count += 1
                self._record_cache_hit(key)
                
                if use_pickle:
                    return pickle.loads(cached_data)
                else:
                    return json.loads(cached_data)
            
            # 缓存未命中，执行工厂函数
            self.miss_count += 1
            self._record_cache_miss(key)
            
            result = await factory() if callable(factory) else factory
            
            # 存储到缓存
            if use_pickle:
                serialized_data = pickle.dumps(result)
            else:
                serialized_data = json.dumps(result, default=str)
            
            await self.redis.setex(key, ttl, serialized_data)
            return result
            
        except Exception as e:
            # 缓存失败时直接返回结果
            if callable(factory):
                return await factory()
            return factory
    
    async def invalidate(self, key: str):
        """删除单个缓存"""
        await self.redis.delete(key)
    
    async def invalidate_pattern(self, pattern: str):
        """删除匹配模式的缓存"""
        keys = await self.redis.keys(pattern)
        if keys:
            await self.redis.delete(*keys)
    
    async def get_cache_info(self, key: str) -> Optional[Dict[str, Any]]:
        """获取缓存信息"""
        ttl = await self.redis.ttl(key)
        exists = await self.redis.exists(key)
        
        if exists:
            return {
                "key": key,
                "exists": True,
                "ttl": ttl,
                "expires_at": datetime.utcnow() + timedelta(seconds=ttl) if ttl > 0 else None
            }
        return {"key": key, "exists": False}
    
    def _record_cache_hit(self, key: str):
        """记录缓存命中"""
        prefix = key.split(':')[0]
        if prefix not in self.cache_stats:
            self.cache_stats[prefix] = {"hits": 0, "misses": 0}
        self.cache_stats[prefix]["hits"] += 1
    
    def _record_cache_miss(self, key: str):
        """记录缓存未命中"""
        prefix = key.split(':')[0]
        if prefix not in self.cache_stats:
            self.cache_stats[prefix] = {"hits": 0, "misses": 0}
        self.cache_stats[prefix]["misses"] += 1
    
    def get_cache_stats(self) -> Dict[str, Any]:
        """获取缓存统计"""
        total_requests = self.hit_count + self.miss_count
        hit_rate = (self.hit_count / total_requests * 100) if total_requests > 0 else 0
        
        # 计算各前缀的命中率
        prefix_stats = {}
        for prefix, stats in self.cache_stats.items():
            total = stats["hits"] + stats["misses"]
            prefix_hit_rate = (stats["hits"] / total * 100) if total > 0 else 0
            prefix_stats[prefix] = {
                **stats,
                "total_requests": total,
                "hit_rate": round(prefix_hit_rate, 2)
            }
        
        return {
            "total_hits": self.hit_count,
            "total_misses": self.miss_count,
            "total_requests": total_requests,
            "hit_rate": round(hit_rate, 2),
            "prefix_stats": prefix_stats
        }
    
    def reset_stats(self):
        """重置统计信息"""
        self.hit_count = 0
        self.miss_count = 0
        self.cache_stats.clear()

def cache_result(
    prefix: str, 
    ttl: int = 3600, 
    use_pickle: bool = True,
    cache_optimizer: Optional[CacheOptimizer] = None
):
    """缓存装饰器"""
    def decorator(func):
        @wraps(func)
        async def wrapper(*args, **kwargs):
            if not cache_optimizer:
                # 如果没有提供缓存优化器，直接执行函数
                return await func(*args, **kwargs)
            
            # 生成缓存键
            cache_key = cache_optimizer._generate_cache_key(prefix, *args, **kwargs)
            
            # 使用缓存优化器
            return await cache_optimizer.get_or_set(
                cache_key,
                lambda: func(*args, **kwargs),
                ttl,
                use_pickle
            )
        
        return wrapper
    return decorator

class SmartCacheManager:
    """智能缓存管理器"""
    
    def __init__(self, cache_optimizer: CacheOptimizer):
        self.cache_optimizer = cache_optimizer
        self.cache_dependencies: Dict[str, List[str]] = {}
    
    def add_dependency(self, cache_key: str, dependencies: List[str]):
        """添加缓存依赖关系"""
        self.cache_dependencies[cache_key] = dependencies
    
    async def invalidate_dependent_caches(self, changed_entity: str):
        """根据实体变更失效相关缓存"""
        patterns_to_invalidate = []
        
        # 查找依赖于该实体的缓存
        for cache_key, dependencies in self.cache_dependencies.items():
            if changed_entity in dependencies:
                patterns_to_invalidate.append(f"{cache_key}:*")
        
        # 批量失效缓存
        for pattern in patterns_to_invalidate:
            await self.cache_optimizer.invalidate_pattern(pattern)
    
    async def warm_up_cache(self, warm_up_functions: Dict[str, Callable]):
        """预热缓存"""
        for cache_key, func in warm_up_functions.items():
            try:
                await self.cache_optimizer.get_or_set(
                    cache_key,
                    func,
                    ttl=3600
                )
            except Exception as e:
                # 预热失败不影响系统运行
                pass