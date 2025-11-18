"""
初始化所有基础数据的主脚本
"""
import asyncio
import sys
import os

# 添加项目根目录到Python路径
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from init_rbac_data import init_rbac_data
from init_brand_data import init_brand_data
from init_vehicle_model_data import init_vehicle_model_data
from init_article_data import init_article_data
from init_news_data import init_news_data
from init_second_hand_data import init_second_hand_data

async def init_all_data():
    """初始化所有基础数据"""
    print("=" * 50)
    print("开始初始化系统基础数据")
    print("=" * 50)
    
    try:
        # 1. 初始化RBAC权限数据
        if init_rbac_data:
            print("\n1. 初始化RBAC权限数据...")
            await init_rbac_data()
        else:
            print("\n1. 跳过RBAC数据初始化")
        
        # 2. 初始化品牌数据
        print("\n2. 初始化品牌数据...")
        await init_brand_data()
        
        # 3. 初始化车型数据
        print("\n3. 初始化车型数据...")
        await init_vehicle_model_data()
        
        # 4. 初始化新闻数据
        print("\n4. 初始化新闻数据...")
        await init_news_data()
        
        # 5. 初始化文章数据
        print("\n5. 初始化文章数据...")
        await init_article_data()
        
        # 6. 初始化二手车数据
        print("\n6. 初始化二手车数据...")
        await init_second_hand_data()
        
        print("\n" + "=" * 50)
        print("所有基础数据初始化完成！")
        print("=" * 50)
        
    except Exception as e:
        print(f"\n初始化失败: {str(e)}")
        raise

if __name__ == "__main__":
    import sys
    if sys.platform == 'win32':
        asyncio.set_event_loop_policy(asyncio.WindowsProactorEventLoopPolicy())
    
    try:
        asyncio.run(init_all_data())
    except KeyboardInterrupt:
        pass