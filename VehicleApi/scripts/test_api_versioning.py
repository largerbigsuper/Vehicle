#!/usr/bin/env python3
"""测试API版本管理脚本"""

import asyncio
import sys
import os

# 添加项目根目录到Python路径
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.core.versioning import APIVersion, version_info


async def test_api_versioning():
    """测试API版本管理"""
    print("🔍 测试API版本管理...")
    
    try:
        # 测试版本信息
        print("\n📊 版本信息:")
        info = version_info()
        print(f"  当前版本: {info['current_version']}")
        print(f"  支持版本: {', '.join(info['supported_versions'])}")
        
        for version, details in info['version_info'].items():
            print(f"\n  {version.upper()}:")
            print(f"    状态: {details['status']}")
            print(f"    描述: {details['description']}")
            print(f"    功能: {', '.join(details['features'])}")
        
        # 测试版本枚举
        print(f"\n🔧 版本枚举测试:")
        print(f"  V1: {APIVersion.V1.value}")
        print(f"  V2: {APIVersion.V2.value}")
        
        print("\n✅ API版本管理测试完成!")
        return True
        
    except Exception as e:
        print(f"❌ API版本管理测试失败: {str(e)}")
        return False


if __name__ == "__main__":
    success = asyncio.run(test_api_versioning())
    sys.exit(0 if success else 1)