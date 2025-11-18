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
        
        print("\n" + "=" * 50)
        print("所有基础数据初始化完成！")
        print("=" * 50)
        
    except Exception as e:
        print(f"\n初始化失败: {str(e)}")
        raise

if __name__ == "__main__":
    asyncio.run(init_all_data())