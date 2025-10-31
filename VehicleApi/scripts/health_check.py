#!/usr/bin/env python3
"""
健康检查脚本
用于检查应用和依赖服务的健康状态
"""

import asyncio
import sys
import time
from typing import Dict, Any
import httpx
import redis
import pymysql
from sqlalchemy import create_engine, text

# 配置
API_URL = "http://localhost:8000"
DATABASE_URL = "mysql+pymysql://root:password@localhost:3306/vehicle_db?charset=utf8mb4"
REDIS_URL = "redis://localhost:6379/0"

async def check_api_health() -> Dict[str, Any]:
    """检查API健康状态"""
    try:
        async with httpx.AsyncClient() as client:
            response = await client.get(f"{API_URL}/health", timeout=10)
            return {
                "status": "healthy" if response.status_code == 200 else "unhealthy",
                "response_time": response.elapsed.total_seconds(),
                "status_code": response.status_code
            }
    except Exception as e:
        return {
            "status": "unhealthy",
            "error": str(e)
        }

def check_database_health() -> Dict[str, Any]:
    """检查数据库健康状态"""
    try:
        engine = create_engine(DATABASE_URL)
        start_time = time.time()
        
        with engine.connect() as conn:
            result = conn.execute(text("SELECT 1"))
            result.fetchone()
        
        response_time = time.time() - start_time
        return {
            "status": "healthy",
            "response_time": response_time
        }
    except Exception as e:
        return {
            "status": "unhealthy",
            "error": str(e)
        }

def check_redis_health() -> Dict[str, Any]:
    """检查Redis健康状态"""
    try:
        r = redis.from_url(REDIS_URL)
        start_time = time.time()
        
        r.ping()
        
        response_time = time.time() - start_time
        return {
            "status": "healthy",
            "response_time": response_time,
            "info": {
                "used_memory": r.info()["used_memory_human"],
                "connected_clients": r.info()["connected_clients"]
            }
        }
    except Exception as e:
        return {
            "status": "unhealthy",
            "error": str(e)
        }

async def main():
    """主函数"""
    print("🔍 开始健康检查...")
    print("=" * 50)
    
    # 检查API
    print("📡 检查API服务...")
    api_health = await check_api_health()
    print(f"   状态: {api_health['status']}")
    if 'response_time' in api_health:
        print(f"   响应时间: {api_health['response_time']:.3f}s")
    if 'error' in api_health:
        print(f"   错误: {api_health['error']}")
    
    # 检查数据库
    print("\n🗄️ 检查数据库...")
    db_health = check_database_health()
    print(f"   状态: {db_health['status']}")
    if 'response_time' in db_health:
        print(f"   响应时间: {db_health['response_time']:.3f}s")
    if 'error' in db_health:
        print(f"   错误: {db_health['error']}")
    
    # 检查Redis
    print("\n🔴 检查Redis...")
    redis_health = check_redis_health()
    print(f"   状态: {redis_health['status']}")
    if 'response_time' in redis_health:
        print(f"   响应时间: {redis_health['response_time']:.3f}s")
    if 'info' in redis_health:
        print(f"   内存使用: {redis_health['info']['used_memory']}")
        print(f"   连接数: {redis_health['info']['connected_clients']}")
    if 'error' in redis_health:
        print(f"   错误: {redis_health['error']}")
    
    # 总结
    print("\n" + "=" * 50)
    all_healthy = all([
        api_health['status'] == 'healthy',
        db_health['status'] == 'healthy',
        redis_health['status'] == 'healthy'
    ])
    
    if all_healthy:
        print("✅ 所有服务健康")
        sys.exit(0)
    else:
        print("❌ 部分服务不健康")
        sys.exit(1)

if __name__ == "__main__":
    asyncio.run(main())