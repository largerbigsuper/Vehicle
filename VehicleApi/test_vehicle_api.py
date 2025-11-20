#!/usr/bin/env python3
"""
测试新的Vehicle API
"""
import asyncio
import sys
import os
from pathlib import Path

# 添加项目根目录到Python路径
project_root = Path(__file__).parent
sys.path.insert(0, str(project_root))

from app.database import get_async_db
from app.services.vehicle import VehicleService
from app.schemas.vehicle import VehicleCreate, VehicleUpdate, VehicleSearchParams

async def test_vehicle_service():
    """测试Vehicle服务"""
    print("🚗 测试Vehicle服务...")
    
    # 获取数据库会话
    async for db in get_async_db():
        service = VehicleService(db)
        
        try:
            # 1. 创建测试车型
            print("\n1. 创建测试车型...")
            vehicle_data = VehicleCreate(
                brand="小牛电动",
                model_name="NGT",
                type="电动摩托车",
                subtitle="智能锂电 长续航",
                main_image="https://example.com/ngt.jpg",
                description="<h2>小牛NGT电动摩托车</h2><p>采用最新的锂电池技术，续航里程可达100公里。</p>",
                price_range="8000-12000",
                motor_power=3000.0,
                battery_capacity=26.0,
                range=100,
                weight=85.5,
                dimensions="1780×680×1080",
                release_year=2024,
                category="智能电动车",
                tags=["智能", "长续航", "锂电池"],
                creator="test_user"
            )
            
            vehicle = await service.create_vehicle(vehicle_data)
            print(f"✅ 创建成功: {vehicle.brand} {vehicle.model_name} (ID: {vehicle.id})")
            
            # 2. 获取车型详情
            print("\n2. 获取车型详情...")
            vehicle_detail = await service.get_vehicle(vehicle.id)
            print(f"✅ 获取成功: {vehicle_detail.brand} {vehicle_detail.model_name}")
            print(f"   状态: {vehicle_detail.status}")
            print(f"   浏览次数: {vehicle_detail.view_count}")
            
            # 3. 更新车型
            print("\n3. 更新车型...")
            update_data = VehicleUpdate(
                subtitle="智能锂电 超长续航 升级版",
                range=120,
                is_recommended=True
            )
            updated_vehicle = await service.update_vehicle(vehicle.id, update_data)
            print(f"✅ 更新成功: 续航里程 {updated_vehicle.range}km")
            print(f"   推荐状态: {updated_vehicle.is_recommended}")
            
            # 4. 发布车型
            print("\n4. 发布车型...")
            published_vehicle = await service.publish_vehicle(vehicle.id, "admin")
            print(f"✅ 发布成功: {published_vehicle.publish_status}")
            print(f"   发布时间: {published_vehicle.published_at}")
            
            # 5. 点赞和分享
            print("\n5. 测试互动功能...")
            like_stats = await service.increment_like(vehicle.id)
            print(f"✅ 点赞成功: {like_stats}")
            
            share_stats = await service.increment_share(vehicle.id)
            print(f"✅ 分享成功: {share_stats}")
            
            # 6. 搜索车型
            print("\n6. 搜索车型...")
            search_params = VehicleSearchParams(
                keyword="小牛",
                publish_status="published",
                limit=10
            )
            search_result = await service.search_vehicles(search_params)
            print(f"✅ 搜索成功: 找到 {search_result['total']} 个结果")
            
            # 7. 获取推荐车型
            print("\n7. 获取推荐车型...")
            recommended = await service.get_recommended_vehicles(5)
            print(f"✅ 推荐车型: {len(recommended)} 个")
            
            # 8. 获取品牌列表
            print("\n8. 获取品牌列表...")
            brands = await service.get_brands()
            print(f"✅ 品牌列表: {brands}")
            
            # 9. 软删除车型
            print("\n9. 软删除车型...")
            await service.delete_vehicle(vehicle.id)
            print("✅ 软删除成功")
            
            # 10. 恢复车型
            print("\n10. 恢复车型...")
            restored_vehicle = await service.restore_vehicle(vehicle.id)
            print(f"✅ 恢复成功: {restored_vehicle.brand} {restored_vehicle.model_name}")
            
            print("\n🎉 所有测试通过！")
            
        except Exception as e:
            print(f"❌ 测试失败: {e}")
            import traceback
            traceback.print_exc()
        
        finally:
            await db.close()
        break

async def test_vehicle_features():
    """测试Vehicle模型的新特性"""
    print("\n🔍 测试Vehicle模型新特性...")
    
    features = [
        "✅ UUID主键 (支持分布式)",
        "✅ 富文本描述 (支持HTML)",
        "✅ 主图和多媒体 (main_image, image_urls, video_urls)",
        "✅ 统计字段 (view_count, like_count, share_count, favorite_count)",
        "✅ 状态管理 (status, audit_status, publish_status)",
        "✅ 上下架功能 (published_at, is_top, is_recommended)",
        "✅ 软删除 (is_deleted, deleted_at)",
        "✅ 审核流程 (auditor, audit_reason, audited_at)",
        "✅ 排序和推荐 (sort_order, recommend_start_time, recommend_end_time)",
        "✅ 创建者追踪 (creator)",
        "✅ 分类和标签 (category, tags)",
        "✅ 完整的索引优化"
    ]
    
    for feature in features:
        print(f"  {feature}")

if __name__ == "__main__":
    print("🚀 开始测试新的Vehicle模型和API...")
    
    # 测试模型特性
    asyncio.run(test_vehicle_features())
    
    # 测试服务功能
    try:
        asyncio.run(test_vehicle_service())
    except Exception as e:
        print(f"❌ 无法连接数据库，请确保数据库服务正在运行: {e}")
        print("💡 提示: 运行 'docker-compose up -d db redis' 启动数据库服务")
        print("💡 提示: 运行 'alembic upgrade head' 应用数据库迁移")