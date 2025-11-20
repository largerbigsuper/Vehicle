#!/usr/bin/env python3
"""
初始化品牌数据脚本
"""
import asyncio
import sys
import os

# 添加项目根目录到Python路径
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from sqlalchemy import select, func, delete, text
from app.database import get_async_db
from app.models.brand import Brand

# 品牌数据
SAMPLE_BRANDS = [
    {
        "name": "niu",
        "display_name": "小牛电动",
        "logo_url": "https://s.coze.cn/image/JHn8E5jOYJE/",
        "description": "专注于智能城市出行解决方案，以设计和技术创新著称",
        "country": "china",
        "website": "https://www.niu.com",
        "is_active": True,
        "sort_order": 100
    },
    {
        "name": "yadea",
        "display_name": "雅迪",
        "logo_url": "https://s.coze.cn/image/cOYZE1QOybk/",
        "description": "全球领先的两轮电动车品牌，产品覆盖电动自行车和电动摩托车",
        "country": "china",
        "website": "https://www.yadea.com.cn",
        "is_active": True,
        "sort_order": 95
    },
    {
        "name": "ninebot",
        "display_name": "九号",
        "logo_url": "https://s.coze.cn/image/tiOU9maAqrE/",
        "description": "智能短交通和机器人领域的创新企业，以智能化产品为特色",
        "country": "china",
        "website": "https://www.ninebot.com",
        "is_active": True,
        "sort_order": 90
    },
    {
        "name": "aima",
        "display_name": "爱玛",
        "logo_url": "https://s.coze.cn/image/dieBoF9zUNo/",
        "description": "中国电动车行业的领军企业，注重产品质量和用户体验",
        "country": "china",
        "website": "https://www.aima.com.cn",
        "is_active": True,
        "sort_order": 85
    },
    {
        "name": "tailg",
        "display_name": "台铃",
        "logo_url": "https://s.coze.cn/image/CceQiMiba3o/",
        "description": "专注于长续航电动车研发制造，拥有多项核心技术专利",
        "country": "china",
        "website": "https://www.tailg.com.cn",
        "is_active": True,
        "sort_order": 80
    },
    {
        "name": "luyuan",
        "display_name": "绿源",
        "logo_url": "https://s.coze.cn/image/zMFNzxArWss/",
        "description": "以安全为核心的电动车品牌，首创多项安全技术",
        "country": "china",
        "website": "https://www.luyuan.cn",
        "is_active": True,
        "sort_order": 75
    },
    {
        "name": "sunra",
        "display_name": "新日",
        "logo_url": "https://s.coze.cn/image/OiI9PFu-NXI/",
        "description": "中国电动车行业的先行者，注重技术创新和品质提升",
        "country": "china",
        "website": "https://www.sunra.com",
        "is_active": True,
        "sort_order": 70
    },
    {
        "name": "lima",
        "display_name": "立马",
        "logo_url": "https://s.coze.cn/image/IyUpJ7NyPes/",
        "description": "专注于高性能电动车的研发生产，产品以动力强劲著称",
        "country": "china",
        "website": "https://www.lima.com.cn",
        "is_active": True,
        "sort_order": 65
    },
    {
        "name": "jinjian",
        "display_name": "金箭",
        "logo_url": "https://s.coze.cn/image/QXt4KYAhBrc/",
        "description": "以性价比为优势的电动车品牌，产品覆盖广泛消费群体",
        "country": "china",
        "website": "https://www.jinjian.com.cn",
        "is_active": True,
        "sort_order": 60
    },
    {
        "name": "xiaodao",
        "display_name": "小刀",
        "logo_url": "https://s.coze.cn/image/UuHk0VVnCpQ/",
        "description": "注重产品创新和技术升级，拥有多项核心技术",
        "country": "china",
        "website": "https://www.xiaodao.com.cn",
        "is_active": True,
        "sort_order": 55
    },
    {
        "name": "soco",
        "display_name": "速珂",
        "logo_url": "https://s.coze.cn/image/q2f-GRwty-w/",
        "description": "专注于高端电动摩托车的设计制造，产品具有强烈的设计感",
        "country": "china",
        "website": "https://www.socotc.com",
        "is_active": True,
        "sort_order": 50
    },
    {
        "name": "senlan",
        "display_name": "森蓝",
        "logo_url": "https://s.coze.cn/image/j4me5nZ0Mlk/",
        "description": "宗申产业集团旗下高端电动摩托车品牌，注重性能和品质",
        "country": "china",
        "website": "https://www.senlan.com.cn",
        "is_active": True,
        "sort_order": 45
    }
]

async def init_brand_data():
    """初始化品牌数据"""
    print("开始初始化品牌数据...")
    
    async for db in get_async_db():
        try:
            # 检查是否已有数据
            result = await db.execute(select(func.count(Brand.id)))
            count = result.scalar()
            
            if count > 0:
                print(f"数据库中已有 {count} 条品牌数据，先删除...")
                # 禁用外键约束检查
                await db.execute(text("SET FOREIGN_KEY_CHECKS = 0"))
                await db.execute(delete(Brand))
                await db.execute(text("SET FOREIGN_KEY_CHECKS = 1"))
                await db.commit()
                print("已删除所有现有品牌数据")
            
            # 创建示例品牌数据
            brands = []
            for brand_data in SAMPLE_BRANDS:
                brand = Brand(**brand_data)
                brands.append(brand)
                db.add(brand)
            
            await db.commit()
            print(f"成功创建 {len(brands)} 条品牌数据")
            
            # 显示创建的品牌
            for brand in brands:
                print(f"- {brand.display_name} ({brand.name})")
                
        except Exception as e:
            await db.rollback()
            print(f"初始化品牌数据失败: {e}")
            raise
        finally:
            break

if __name__ == "__main__":
    asyncio.run(init_brand_data())