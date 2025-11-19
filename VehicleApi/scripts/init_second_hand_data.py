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
        "user_id": 4,  # testuser
        "model_id": 1,  # 假设车型ID为1
        "year": 2022,
        "price": 2200.0,
        "mileage": 1200,
        "condition": "良好",
        "location": "北京市朝阳区",
        "contact_info": "138****1234",
        "description": "九号电动车C30，9成新，急售。个人一手车，九成新，电池续航正常，无事故，因搬家急售。",
        "status": "已发布"
    },
    {
        "user_id": 4,
        "model_id": 2,
        "year": 2023,
        "price": 2100.0,
        "mileage": 800,
        "condition": "良好",
        "location": "上海市浦东新区",
        "contact_info": "139****5678",
        "description": "爱玛小蜜豆，女士自用，保养良好，外观无划痕，电池健康度95%以上。",
        "status": "已发布"
    },
    {
        "user_id": 4,
        "model_id": 3,
        "year": 2023,
        "price": 2800.0,
        "mileage": 1500,
        "condition": "良好",
        "location": "广州市天河区",
        "contact_info": "136****9012",
        "description": "雅迪冠能2.0，续航100公里，诚心出售。石墨烯电池，续航能力强，日常通勤使用，车况良好。",
        "status": "已发布"
    },
    {
        "user_id": 4,
        "model_id": 4,
        "year": 2022,
        "price": 4200.0,
        "mileage": 2000,
        "condition": "良好",
        "location": "深圳市南山区",
        "contact_info": "137****3456",
        "description": "小牛NGT智能电动车，科技感十足。智能互联功能完好，APP控制正常，动力强劲，适合城市通勤。",
        "status": "已发布"
    },
    {
        "user_id": 4,
        "model_id": 5,
        "year": 2023,
        "price": 3500.0,
        "mileage": 1000,
        "condition": "优秀",
        "location": "杭州市西湖区",
        "contact_info": "135****7890",
        "description": "台铃狮子，超长续航，长途骑行首选。续航120公里，适合长途骑行，车况优秀，刚做过保养。",
        "status": "已发布"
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
            
            # 检查用户数据是否存在
            from app.models.user import User
            from app.models.vehicle_model import VehicleModel
            
            user_result = await db.execute(select(User))
            existing_users = user_result.scalars().all()
            
            if not existing_users:
                print("警告: 没有找到用户数据，跳过二手车初始化")
                print("请先运行RBAC数据初始化脚本")
                return
            
            # 检查车型数据是否存在
            model_result = await db.execute(select(VehicleModel))
            existing_models = model_result.scalars().all()
            
            if not existing_models:
                print("警告: 没有找到车型数据，跳过二手车初始化")
                print("请先运行车型数据初始化脚本")
                return
            
            # 使用实际存在的用户ID和车型ID
            user_ids = [user.id for user in existing_users]
            model_ids = [model.id for model in existing_models[:5]]  # 取前5个车型
            
            # 优先使用testuser，如果不存在则使用第一个用户
            testuser = next((user for user in existing_users if user.username == "testuser"), None)
            default_user_id = testuser.id if testuser else user_ids[0]
            
            print("开始创建新的二手车数据...")
            
            # 创建二手车数据
            vehicles = []
            for i, vehicle_data in enumerate(SECOND_HAND_DATA):
                if i < len(model_ids):
                    vehicle = SecondHandVehicle(
                        user_id=default_user_id,  # 使用实际存在的用户ID
                        model_id=model_ids[i],  # 使用实际存在的车型ID
                        year=vehicle_data["year"],
                        price=vehicle_data["price"],
                        mileage=vehicle_data["mileage"],
                        condition=vehicle_data["condition"],
                        location=vehicle_data["location"],
                        contact_info=vehicle_data["contact_info"],
                        description=vehicle_data["description"],
                        status=vehicle_data["status"],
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
                print(f"- 二手车ID: {vehicle.model_id} - ¥{vehicle.price} ({vehicle.location})")
                
        except Exception as e:
            await db.rollback()
            print(f"初始化二手车数据失败: {str(e)}")
            raise
        finally:
            break

if __name__ == "__main__":
    asyncio.run(init_second_hand_data())