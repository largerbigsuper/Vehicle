"""
初始化车型数据脚本
"""
import asyncio
import sys
import os
from datetime import datetime

# 添加项目根目录到Python路径
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from sqlalchemy import select, delete
from app.database import get_async_db
from app.models.vehicle_model import VehicleModel

# 车型初始数据
VEHICLE_MODEL_DATA = [
    {
        "brand": "九号",
        "model_name": "九号电动车C30",
        "type": "电动自行车",
        "price_range": "2999-3499",
        "motor_power": 400.0,
        "battery_capacity": 48.0,
        "range": 65,
        "weight": 55.0,
        "dimensions": "1780×680×1160",
        "release_year": 2023,
        "description": "九号C30电动车，搭载400W电机，续航65公里，适合城市通勤。"
    },
    {
        "brand": "爱玛",
        "model_name": "爱玛小蜜豆",
        "type": "电动自行车", 
        "price_range": "2599-2999",
        "motor_power": 350.0,
        "battery_capacity": 48.0,
        "range": 60,
        "weight": 50.0,
        "dimensions": "1750×650×1100",
        "release_year": 2023,
        "description": "爱玛小蜜豆，时尚外观，轻便实用，适合女性用户。"
    },
    {
        "brand": "雅迪",
        "model_name": "雅迪冠能2.0",
        "type": "电动自行车",
        "price_range": "3299-3799",
        "motor_power": 400.0,
        "battery_capacity": 60.0,
        "range": 100,
        "weight": 58.0,
        "dimensions": "1820×700×1180",
        "release_year": 2023,
        "description": "雅迪冠能2.0，石墨烯电池技术，续航100公里，性能卓越。"
    },
    {
        "brand": "小牛",
        "model_name": "小牛NGT",
        "type": "电动摩托车",
        "price_range": "4999-5999",
        "motor_power": 1200.0,
        "battery_capacity": 60.0,
        "range": 80,
        "weight": 75.0,
        "dimensions": "1900×750×1200",
        "release_year": 2023,
        "description": "小牛NGT智能电动摩托车，1200W动力，智能互联，城市出行首选。"
    },
    {
        "brand": "台铃",
        "model_name": "台铃狮子",
        "type": "电动摩托车",
        "price_range": "3999-4499",
        "motor_power": 800.0,
        "battery_capacity": 72.0,
        "range": 120,
        "weight": 68.0,
        "dimensions": "1850×720×1150",
        "release_year": 2023,
        "description": "台铃狮子，超长续航120公里，动力强劲，适合长途骑行。"
    }
]

async def clean_vehicle_model_data(db):
    """清理车型数据"""
    result = await db.execute(select(VehicleModel))
    existing_models = result.scalars().all()
    
    if existing_models:
        print(f"发现 {len(existing_models)} 个已存在车型，先删除...")
        await db.execute(delete(VehicleModel))
        await db.commit()
        print("已删除所有现有车型数据")

async def init_vehicle_model_data():
    """初始化车型数据"""
    print("开始初始化车型数据...")
    
    async for db in get_async_db():
        try:
            await clean_vehicle_model_data(db)
            print("开始创建新的车型数据...")
            
            # 创建车型数据
            models = []
            for model_data in VEHICLE_MODEL_DATA:
                model = VehicleModel(
                    brand=model_data["brand"],
                    model_name=model_data["model_name"],
                    type=model_data["type"],
                    price_range=model_data["price_range"],
                    motor_power=model_data["motor_power"],
                    battery_capacity=model_data["battery_capacity"],
                    range=model_data["range"],
                    weight=model_data["weight"],
                    dimensions=model_data["dimensions"],
                    release_year=model_data["release_year"],
                    description=model_data["description"],
                    created_at=datetime.utcnow(),
                    updated_at=datetime.utcnow()
                )
                models.append(model)
            
            # 批量插入
            db.add_all(models)
            await db.commit()
            
            print(f"成功初始化 {len(models)} 个车型数据")
            
            # 显示创建的车型
            for model in models:
                print(f"- {model.brand} {model.model_name} ({model.type})")
                
        except Exception as e:
            await db.rollback()
            print(f"初始化车型数据失败: {str(e)}")
            raise
        finally:
            break

if __name__ == "__main__":
    asyncio.run(init_vehicle_model_data())