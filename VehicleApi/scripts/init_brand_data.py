"""
初始化品牌数据脚本
"""
import asyncio
import sys
import os
from datetime import datetime

# 添加项目根目录到Python路径
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from sqlalchemy import select, delete
from app.database import get_async_db
from app.models.brand import Brand

# 电动车品牌初始数据
BRAND_DATA = [
    {
        "name": "ninebot",
        "display_name": "九号",
        "description": "全球领先的智能短交通和服务类机器人产品制造商",
        "country": "中国",
        "website": "https://www.ninebot.com",
        "is_active": True,
        "sort_order": 1
    },
    {
        "name": "aima",
        "display_name": "爱玛",
        "description": "中国电动车行业领军品牌，专注绿色出行解决方案",
        "country": "中国",
        "website": "https://www.aima.com.cn",
        "is_active": True,
        "sort_order": 2
    },
    {
        "name": "yadea",
        "display_name": "雅迪",
        "description": "全球电动车销量领先品牌，致力于高端智能电动车",
        "country": "中国",
        "website": "https://www.yadea.com.cn",
        "is_active": True,
        "sort_order": 3
    },
    {
        "name": "sunra",
        "display_name": "新日",
        "description": "中国电动车行业知名品牌，产品覆盖全系列电动车",
        "country": "中国",
        "website": "https://www.sunra.com",
        "is_active": True,
        "sort_order": 4
    },
    {
        "name": "lvyuan",
        "display_name": "绿源",
        "description": "专业电动车制造商，注重产品品质和技术创新",
        "country": "中国",
        "website": "https://www.lvyuan.com.cn",
        "is_active": True,
        "sort_order": 5
    },
    {
        "name": "tailing",
        "display_name": "台铃",
        "description": "中国电动车行业领先品牌，专注节能环保技术",
        "country": "中国",
        "website": "https://www.tailing.com.cn",
        "is_active": True,
        "sort_order": 6
    },
    {
        "name": "lima",
        "display_name": "立马",
        "description": "电动车行业知名品牌，产品线丰富，性价比高",
        "country": "中国",
        "website": "https://www.lima.com.cn",
        "is_active": True,
        "sort_order": 7
    },
    {
        "name": "byvin",
        "display_name": "比德文",
        "description": "专业电动车制造企业，注重产品质量和用户体验",
        "country": "中国",
        "website": "https://www.byvin.com.cn",
        "is_active": True,
        "sort_order": 8
    },
    {
        "name": "xiaodao",
        "display_name": "小刀",
        "description": "电动车行业知名品牌，产品设计时尚，性能可靠",
        "country": "中国",
        "website": "https://www.xiaodao.com.cn",
        "is_active": True,
        "sort_order": 9
    },
    {
        "name": "opai",
        "display_name": "欧派",
        "description": "电动车制造商，专注于产品创新和品质提升",
        "country": "中国",
        "website": "https://www.opai.com.cn",
        "is_active": True,
        "sort_order": 10
    },
    {
        "name": "xiaomi",
        "display_name": "小米",
        "description": "科技公司推出的智能电动车产品，注重科技体验",
        "country": "中国",
        "website": "https://www.mi.com",
        "is_active": True,
        "sort_order": 11
    },
    {
        "name": "niu",
        "display_name": "小牛",
        "description": "智能电动车品牌，专注城市出行解决方案",
        "country": "中国",
        "website": "https://www.niu.com",
        "is_active": True,
        "sort_order": 12
    },
    {
        "name": "gogoro",
        "display_name": "Gogoro",
        "description": "台湾智能电动车品牌，以换电技术著称",
        "country": "台湾",
        "website": "https://www.gogoro.com",
        "is_active": True,
        "sort_order": 13
    },
    {
        "name": "vespa",
        "display_name": "Vespa",
        "description": "意大利经典踏板车品牌，推出电动版本",
        "country": "意大利",
        "website": "https://www.vespa.com",
        "is_active": True,
        "sort_order": 14
    },
    {
        "name": "zero",
        "display_name": "Zero",
        "description": "美国电动摩托车制造商，专注高性能电动摩托车",
        "country": "美国",
        "website": "https://www.zeromotorcycles.com",
        "is_active": True,
        "sort_order": 15
    }
]

async def clean_brand_data(db):
    """清理品牌数据"""
    result = await db.execute(select(Brand))
    existing_brands = result.scalars().all()
    
    if existing_brands:
        print(f"发现 {len(existing_brands)} 个已存在品牌，先删除...")
        await db.execute(delete(Brand))
        await db.commit()
        print("已删除所有现有品牌数据")

async def init_brand_data():
    """初始化品牌数据"""
    print("开始初始化品牌数据...")
    
    async for db in get_async_db():
        try:
            await clean_brand_data(db)
            print("开始创建新的品牌数据...")
            
            # 创建品牌数据
            brands = []
            for brand_data in BRAND_DATA:
                brand = Brand(
                    name=brand_data["name"],
                    display_name=brand_data["display_name"],
                    description=brand_data["description"],
                    country=brand_data["country"],
                    website=brand_data["website"],
                    is_active=brand_data["is_active"],
                    sort_order=brand_data["sort_order"],
                    created_at=datetime.utcnow(),
                    updated_at=datetime.utcnow()
                )
                brands.append(brand)
            
            # 批量插入
            db.add_all(brands)
            await db.commit()
            
            print(f"成功初始化 {len(brands)} 个品牌数据")
            
            # 显示创建的品牌
            for brand in brands:
                print(f"- {brand.display_name} ({brand.name}) - {brand.country}")
                
        except Exception as e:
            await db.rollback()
            print(f"初始化品牌数据失败: {str(e)}")
            raise
        finally:
            break

if __name__ == "__main__":
    import sys
    if sys.platform == 'win32':
        asyncio.set_event_loop_policy(asyncio.WindowsProactorEventLoopPolicy())
    
    try:
        asyncio.run(init_brand_data())
    except KeyboardInterrupt:
        pass