#!/usr/bin/env python3
"""
初始化车型数据脚本
"""
import asyncio
import sys
import os
from datetime import datetime

# 添加项目根目录到Python路径
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from sqlalchemy import select, func, delete, text
from app.database import get_async_db
from app.models.vehicle import Vehicle

# 示例车型数据
SAMPLE_VEHICLES = [
    {
        "brand": "小牛",
        "name": "NGT",
        "type": "电动自行车",
        "category": "电动自行车",
        "subtitle": "都市通勤首选，智能科技体验",
        "price_range": "3999-4999",
        "motor_power": 400.0,
        "battery_capacity": 26.0,
        "range": 80,
        "weight": 55.0,
        "dimensions": "1780×680×1160",
        "release_year": 2024,
        "description": "<p>小牛NGT电动自行车，采用最新的智能科技，为都市通勤提供完美解决方案。</p><p>主要特点：</p><ul><li>400W高效电机</li><li>26Ah大容量电池</li><li>80km超长续航</li><li>智能APP控制</li></ul>",
        "tags": ["智能", "长续航", "都市通勤"],
        "status": "published",
        "audit_status": "approved",
        "publish_status": "published",
        "published_at": datetime.utcnow(),
        "is_recommended": True,
        "sort_order": 100
    },
    {
        "brand": "雅迪",
        "name": "冠能2.0",
        "type": "电动自行车",
        "category": "电动自行车",
        "subtitle": "石墨烯电池，超长续航",
        "price_range": "2999-3999",
        "motor_power": 350.0,
        "battery_capacity": 24.0,
        "range": 100,
        "weight": 50.0,
        "dimensions": "1750×650×1150",
        "release_year": 2024,
        "description": "<p>雅迪冠能2.0搭载石墨烯电池技术，实现超长续航里程。</p><p>核心优势：</p><ul><li>石墨烯电池技术</li><li>100km续航里程</li><li>快速充电</li><li>轻量化设计</li></ul>",
        "tags": ["石墨烯", "超长续航", "快充"],
        "status": "published",
        "audit_status": "approved",
        "publish_status": "published",
        "published_at": datetime.utcnow(),
        "is_top": True,
        "sort_order": 90
    },
    {
        "brand": "九号",
        "name": "E125",
        "type": "电动摩托车",
        "category": "电动摩托车",
        "subtitle": "智能电摩，科技出行",
        "price_range": "7999-9999",
        "motor_power": 3000.0,
        "battery_capacity": 32.0,
        "range": 65,
        "weight": 85.0,
        "dimensions": "1930×720×1200",
        "release_year": 2024,
        "description": "<p>九号E125智能电动摩托车，融合前沿科技与经典设计。</p><p>产品亮点：</p><ul><li>3000W强劲动力</li><li>智能仪表盘</li><li>ABS防抱死系统</li><li>无钥匙启动</li></ul>",
        "tags": ["智能", "高性能", "ABS"],
        "status": "published",
        "audit_status": "approved",
        "publish_status": "published",
        "published_at": datetime.utcnow(),
        "is_recommended": True,
        "sort_order": 80
    },
    {
        "brand": "台铃",
        "name": "超能版",
        "type": "电动自行车",
        "category": "电动自行车",
        "subtitle": "一次充电，多跑一倍",
        "price_range": "2599-3299",
        "motor_power": 400.0,
        "battery_capacity": 20.0,
        "range": 120,
        "weight": 48.0,
        "dimensions": "1720×630×1140",
        "release_year": 2024,
        "description": "<p>台铃超能版电动自行车，突破性的续航技术，一次充电多跑一倍。</p><p>技术特色：</p><ul><li>云动力系统</li><li>120km超长续航</li><li>轻量化车身</li><li>智能省电模式</li></ul>",
        "tags": ["超长续航", "省电", "轻量化"],
        "status": "published",
        "audit_status": "approved",
        "publish_status": "published",
        "published_at": datetime.utcnow(),
        "sort_order": 70
    },
    {
        "brand": "爱玛",
        "name": "麦",
        "type": "电动自行车",
        "category": "电动自行车",
        "subtitle": "时尚设计，品质生活",
        "price_range": "2299-2999",
        "motor_power": 350.0,
        "battery_capacity": 18.0,
        "range": 60,
        "weight": 45.0,
        "dimensions": "1700×620×1130",
        "release_year": 2024,
        "description": "<p>爱玛麦系列电动自行车，时尚外观设计，满足品质生活需求。</p><p>设计亮点：</p><ul><li>时尚外观设计</li><li>人性化操控</li><li>舒适骑行体验</li><li>多色彩选择</li></ul>",
        "tags": ["时尚", "舒适", "多彩"],
        "status": "published",
        "audit_status": "approved",
        "publish_status": "published",
        "published_at": datetime.utcnow(),
        "sort_order": 60
    }
]

async def init_vehicle_data():
    """初始化车型数据"""
    print("开始初始化车型数据...")
    
    async for db in get_async_db():
        try:
            # 检查是否已有数据
            result = await db.execute(select(func.count(Vehicle.id)))
            count = result.scalar()
            
            if count > 0:
                print(f"数据库中已有 {count} 条车型数据，先删除...")
                # 禁用外键约束检查
                await db.execute(text("SET FOREIGN_KEY_CHECKS = 0"))
                await db.execute(delete(Vehicle))
                await db.execute(text("SET FOREIGN_KEY_CHECKS = 1"))
                await db.commit()
                print("已删除所有现有车型数据")
            
            # 创建示例车型数据
            vehicles = []
            for vehicle_data in SAMPLE_VEHICLES:
                vehicle = Vehicle(**vehicle_data)
                vehicles.append(vehicle)
                db.add(vehicle)
            
            await db.commit()
            print(f"成功创建 {len(vehicles)} 条车型数据")
            
            # 显示创建的车型
            for vehicle in vehicles:
                print(f"- {vehicle.brand} {vehicle.name} ({vehicle.type})")
                
        except Exception as e:
            await db.rollback()
            print(f"初始化车型数据失败: {e}")
            raise
        finally:
            break

if __name__ == "__main__":
    asyncio.run(init_vehicle_data())