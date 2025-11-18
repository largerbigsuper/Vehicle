"""
初始化二手车数据脚本
"""
import asyncio
import sys
import os
from datetime import datetime, timedelta

# 添加项目根目录到Python路径
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from sqlalchemy import select, delete
from app.database import get_async_db
from app.models.second_hand_vehicle import SecondHandVehicle

# 二手车初始数据
SECOND_HAND_DATA = [
    {
        "title": "九号电动车C30，9成新，急售",
        "brand": "九号",
        "model": "C30",
        "year": 2022,
        "price": 2200.0,
        "original_price": 3299.0,
        "mileage": 1200,
        "condition": "excellent",
        "location": "北京市朝阳区",
        "contact_phone": "138****1234",
        "description": "个人一手车，九成新，电池续航正常，无事故，因搬家急售。",
        "seller_id": 4  # testuser
    },
    {
        "title": "爱玛小蜜豆，女士自用，保养良好",
        "brand": "爱玛", 
        "model": "小蜜豆",
        "year": 2023,
        "price": 2100.0,
        "original_price": 2799.0,
        "mileage": 800,
        "condition": "good",
        "location": "上海市浦东新区",
        "contact_phone": "139****5678",
        "description": "女士自用，保养良好，外观无划痕，电池健康度95%以上。",
        "seller_id": 4  # testuser
    },
    {
        "title": "雅迪冠能2.0，续航100公里，诚心出售",
        "brand": "雅迪",
        "model": "冠能2.0", 
        "year": 2023,
        "price": 2800.0,
        "original_price": 3599.0,
        "mileage": 1500,
        "condition": "good",
        "location": "广州市天河区",
        "contact_phone": "136****9012",
        "description": "石墨烯电池，续航能力强，日常通勤使用，车况良好。",
        "seller_id": 4  # testuser
    },
    {
        "title": "小牛NGT智能电动车，科技感十足",
        "brand": "小牛",
        "model": "NGT",
        "year": 2022,
        "price": 4200.0,
        "original_price": 5499.0,
        "mileage": 2000,
        "condition": "good",
        "location": "深圳市南山区",
        "contact_phone": "137****3456",
        "description": "智能互联功能完好，APP控制正常，动力强劲，适合城市通勤。",
        "seller_id": 4  # testuser
    },
    {
        "title": "台铃狮子，超长续航，长途骑行首选",
        "brand": "台铃",
        "model": "狮子",
        "year": 2023,
        "price": 3500.0,
        "original_price": 4299.0,
        "mileage": 1000,
        "condition": "excellent",
        "location": "杭州市西湖区",
        "contact_phone": "135****7890",
        "description": "续航120公里，适合长途骑行，车况优秀，刚做过保养。",
        "seller_id": 4  # testuser
    }
]

async def clean_second_hand_data(db):
    """清理二手车数据"""
    result = await db.execute(select(SecondHandVehicle))
    existing_vehicles = result.scalars().all()
    
    if existing_vehicles:
        print(f"发现 {len(existing_vehicles)} 个已存在二手车，先删除...")
        await db.execute(delete(SecondHandVehicle))
        await db.commit()
        print("已删除所有现有二手车数据")

async def init_second_hand_data():
    """初始化二手车数据"""
    print("开始初始化二手车数据...")
    
    async for db in get_async_db():
        try:
            await clean_second_hand_data(db)
            print("开始创建新的二手车数据...")
            
            # 创建二手车数据
            vehicles = []
            for vehicle_data in SECOND_HAND_DATA:
                vehicle = SecondHandVehicle(
                    title=vehicle_data["title"],
                    brand=vehicle_data["brand"],
                    model=vehicle_data["model"],
                    year=vehicle_data["year"],
                    price=vehicle_data["price"],
                    original_price=vehicle_data["original_price"],
                    mileage=vehicle_data["mileage"],
                    condition=vehicle_data["condition"],
                    location=vehicle_data["location"],
                    contact_phone=vehicle_data["contact_phone"],
                    description=vehicle_data["description"],
                    seller_id=vehicle_data["seller_id"],
                    is_active=True,
                    created_at=datetime.utcnow(),
                    updated_at=datetime.utcnow()
                )
                vehicles.append(vehicle)
            
            # 批量插入
            db.add_all(vehicles)
            await db.commit()
            
            print(f"成功初始化 {len(vehicles)} 个二手车数据")
            
            # 显示创建的二手车
            for vehicle in vehicles:
                print(f"- {vehicle.brand} {vehicle.model} - ¥{vehicle.price} ({vehicle.location})")
                
        except Exception as e:
            await db.rollback()
            print(f"初始化二手车数据失败: {str(e)}")
            raise
        finally:
            break

if __name__ == "__main__":
    asyncio.run(init_second_hand_data())