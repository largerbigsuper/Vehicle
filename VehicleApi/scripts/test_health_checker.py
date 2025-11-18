#!/usr/bin/env python3
"""测试健康检查器脚本"""

import asyncio
import sys
import os

# 添加项目根目录到Python路径
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.core.health import HealthChecker
from app.database import get_async_db
from app.core.cache import get_redis


async def test_health_checker():
    """测试健康检查器"""
    print("🔍 测试健康检查器...")
    
    try:
        # 获取数据库连接
        async for db in get_async_db():
            # 获取Redis连接
            redis_client = await get_redis()
            
            # 创建健康检查器
            health_checker = HealthChecker(db, redis_client)
            
            print("\n📊 执行健康检查...")
            
            # 检查数据库
            print("  检查数据库连接...")
            db_status = await health_checker.check_database()
            print(f"  数据库状态: {db_status.value}")
            
            # 检查Redis
            print("  检查Redis连接...")
            redis_status = await health_checker.check_redis()
            print(f"  Redis状态: {redis_status.value}")
            
            # 获取整体健康状态
            print("  获取整体健康状态...")
            overall_health = await health_checker.get_overall_health()
            
            print(f"\n✅ 整体健康检查结果:")
            print(f"  状态: {overall_health['status']}")
            print(f"  时间戳: {overall_health['timestamp']}")
            print(f"  组件状态:")
            for component, status in overall_health['components'].items():
                print(f"    {component}: {status}")
            
            break
            
    except Exception as e:
        print(f"❌ 健康检查失败: {str(e)}")
        return False
    
    print("\n🎉 健康检查器测试完成!")
    return True


if __name__ == "__main__":
    success = asyncio.run(test_health_checker())
    sys.exit(0 if success else 1)