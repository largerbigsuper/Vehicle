"""
初始化车辆数据脚本
"""
import asyncio
import sys
import os
import uuid

# 添加项目根目录到Python路径
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from sqlalchemy import select, delete
from app.database import get_async_db
from app.models.vehicle import Vehicle

# 车辆初始数据
VEHICLE_DATA = [
    {
        "model_name": "九号电动车C30",
        "brand": "九号",
        "category": "电动自行车",
        "type": "电动自行车",
        "price_range": "2999-3499",
        "motor_power": 400.0,
        "battery_capacity": 48.0,
        "range": 65,
        "weight": 55.0,
        "dimensions": "1780×680×1160",
        "release_year": 2023,
        "description": "<p>九号C30电动车，搭载400W电机，续航65公里，适合城市通勤。</p><p><strong>主要特点：</strong></p><ul><li>400W高效电机</li><li>48V锂电池</li><li>65公里续航</li><li>智能仪表盘</li></ul>",
        "main_image": "https://example.com/images/ninebot-c30.jpg",
        "status": "published",
        "publish_status": "published"
    },
    {
        "model_name": "爱玛小蜜豆",
        "brand": "爱玛",
        "category": "电动自行车",
        "type": "电动自行车", 
        "price_range": "2599-2999",
        "motor_power": 350.0,
        "battery_capacity": 48.0,
        "range": 60,
        "weight": 50.0,
        "dimensions": "1750×650×1100",
        "release_year": 2023,
        "description": "<p>爱玛小蜜豆，时尚外观，轻便实用，适合女性用户。</p><p><strong>设计亮点：</strong></p><ul><li>时尚可爱外观</li><li>轻量化设计</li><li>多彩配色选择</li><li>人性化细节</li></ul>",
        "main_image": "https://example.com/images/aima-xiaomidou.jpg",
        "status": "published",
        "publish_status": "published"
    },
    {
        "model_name": "雅迪冠能2.0",
        "brand": "雅迪",
        "category": "电动自行车",
        "type": "电动自行车",
        "price_range": "3299-3799",
        "motor_power": 400.0,
        "battery_capacity": 60.0,
        "range": 100,
        "weight": 58.0,
        "dimensions": "1820×700×1180",
        "release_year": 2023,
        "description": "<p>雅迪冠能2.0，石墨烯电池技术，续航100公里，性能卓越。</p><p><strong>核心技术：</strong></p><ul><li>石墨烯电池</li><li>TTFAR增程系统</li><li>智能BMS管理</li><li>快充技术</li></ul>",
        "main_image": "https://example.com/images/yadea-guanneng.jpg",
        "status": "published",
        "publish_status": "published"
    },
    {
        "model_name": "小牛NGT",
        "brand": "小牛",
        "category": "电动摩托车",
        "type": "电动摩托车",
        "price_range": "4999-5999",
        "motor_power": 1200.0,
        "battery_capacity": 60.0,
        "range": 80,
        "weight": 75.0,
        "dimensions": "1900×750×1200",
        "release_year": 2023,
        "description": "<p>小牛NGT智能电动摩托车，1200W动力，智能互联，城市出行首选。</p><p><strong>智能特性：</strong></p><ul><li>1200W强劲动力</li><li>智能互联系统</li><li>GPS定位防盗</li><li>OTA升级</li></ul>",
        "main_image": "https://example.com/images/niu-ngt.jpg",
        "status": "published",
        "publish_status": "published"
    },
    {
        "model_name": "台铃狮子",
        "brand": "台铃",
        "category": "电动摩托车",
        "type": "电动摩托车",
        "price_range": "3999-4499",
        "motor_power": 800.0,
        "battery_capacity": 72.0,
        "range": 120,
        "weight": 68.0,
        "dimensions": "1850×720×1150",
        "release_year": 2023,
        "description": "<p>台铃狮子，超长续航120公里，动力强劲，适合长途骑行。</p><p><strong>性能优势：</strong></p><ul><li>超长续航120km</li><li>800W大功率电机</li><li>72V大容量电池</li><li>智能省电模式</li></ul>",
        "main_image": "https://example.com/images/tailg-shizi.jpg",
        "status": "published",
        "publish_status": "published"
    }
]

async def clean_vehicle_data(db):
    """清理车辆数据"""
    result = await db.execute(select(Vehicle))
    existing_vehicles = result.scalars().all()
    
    if existing_vehicles:
        print(f"发现 {len(existing_vehicles)} 个已存在车辆，先删除...")
        await db.execute(delete(Vehicle))
        await db.commit()
        print("已删除所有现有车辆数据")

async def init_vehicle_data():
    """初始化车辆数据"""
    print("开始初始化车辆数据...")
    
    async for db in get_async_db():
        try:
            await clean_vehicle_data(db)
            print("开始创建新的车辆数据...")
            
            # 创建车辆数据
            vehicles = []
            for vehicle_data in VEHICLE_DATA:
                vehicle = Vehicle(
                    id=str(uuid.uuid4()),
                    model_name=vehicle_data["model_name"],
                    brand=vehicle_data["brand"],
                    category=vehicle_data["category"],
                    type=vehicle_data["type"],
                    price_range=vehicle_data["price_range"],
                    motor_power=vehicle_data["motor_power"],
                    battery_capacity=vehicle_data["battery_capacity"],
                    range=vehicle_data["range"],
                    weight=vehicle_data["weight"],
                    dimensions=vehicle_data["dimensions"],
                    release_year=vehicle_data["release_year"],
                    description=vehicle_data["description"],
                    main_image=vehicle_data["main_image"],
                    status=vehicle_data["status"],
                    audit_status="approved",
                    publish_status=vehicle_data["publish_status"]
                )
                vehicles.append(vehicle)
            
            # 批量插入
            db.add_all(vehicles)
            await db.commit()
            
            print(f"成功初始化 {len(vehicles)} 个车辆数据")
            
            # 显示创建的车辆
            for vehicle in vehicles:
                print(f"- {vehicle.brand} {vehicle.model_name} ({vehicle.type})")
                
        except Exception as e:
            await db.rollback()
            print(f"初始化车辆数据失败: {str(e)}")
            raise
        finally:
            break

if __name__ == "__main__":
    asyncio.run(init_vehicle_data())