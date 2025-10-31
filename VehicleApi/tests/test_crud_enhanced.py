import pytest
from sqlalchemy.ext.asyncio import AsyncSession
from app.crud.vehicle_model import vehicle_model
from app.schemas.vehicle_model import VehicleModelCreate
from app.models.vehicle_model import VehicleModel

class TestEnhancedCRUD:
    """测试增强的CRUD功能"""
    
    @pytest.mark.asyncio
    async def test_soft_delete(self, db: AsyncSession):
        """测试软删除功能"""
        # 创建测试数据
        create_data = VehicleModelCreate(
            brand="测试品牌",
            model_name="测试车型",
            type="电动自行车",
            price_range="3000-4000"
        )
        
        # 创建记录
        created_model = await vehicle_model.create(db, obj_in=create_data)
        model_id = created_model.model_id
        
        # 软删除
        deleted_model = await vehicle_model.soft_remove(db, id=model_id)
        assert deleted_model is not None
        assert deleted_model.is_deleted is True
        assert deleted_model.deleted_at is not None
        
        # 验证软删除后无法通过get_active获取
        active_model = await vehicle_model.get_active(db, id=model_id)
        assert active_model is None
        
        # 但可以通过普通get获取
        model = await vehicle_model.get(db, id=model_id)
        assert model is not None
        assert model.is_deleted is True
    
    @pytest.mark.asyncio
    async def test_restore_soft_deleted(self, db: AsyncSession):
        """测试恢复软删除"""
        # 创建并软删除记录
        create_data = VehicleModelCreate(
            brand="测试品牌2",
            model_name="测试车型2",
            type="电动自行车"
        )
        
        created_model = await vehicle_model.create(db, obj_in=create_data)
        model_id = created_model.model_id
        
        await vehicle_model.soft_remove(db, id=model_id)
        
        # 恢复记录
        restored_model = await vehicle_model.restore(db, id=model_id)
        assert restored_model is not None
        assert restored_model.is_deleted is False
        assert restored_model.deleted_at is None
        
        # 验证可以通过get_active获取
        active_model = await vehicle_model.get_active(db, id=model_id)
        assert active_model is not None
    
    @pytest.mark.asyncio
    async def test_bulk_operations(self, db: AsyncSession):
        """测试批量操作"""
        # 批量创建
        bulk_data = [
            {"brand": "批量品牌1", "model_name": "批量车型1", "type": "电动自行车"},
            {"brand": "批量品牌2", "model_name": "批量车型2", "type": "电动摩托车"},
            {"brand": "批量品牌3", "model_name": "批量车型3", "type": "电动自行车"}
        ]
        
        created_models = await vehicle_model.bulk_create(db, objs_in=bulk_data)
        assert len(created_models) == 3
        
        # 批量更新
        updates = [
            {"id": created_models[0].model_id, "price_range": "2000-3000"},
            {"id": created_models[1].model_id, "price_range": "4000-5000"}
        ]
        
        update_count = await vehicle_model.bulk_update(db, updates=updates)
        assert update_count == 2
        
        # 批量删除
        ids_to_delete = [model.model_id for model in created_models]
        delete_count = await vehicle_model.bulk_delete(db, ids=ids_to_delete)
        assert delete_count == 3
    
    @pytest.mark.asyncio
    async def test_query_builder(self, db: AsyncSession):
        """测试查询构建器"""
        # 创建测试数据
        test_data = [
            {"brand": "小牛", "model_name": "NQi", "type": "电动自行车", "price_range": "3000-4000"},
            {"brand": "雅迪", "model_name": "冠能", "type": "电动摩托车", "price_range": "4000-5000"},
            {"brand": "小牛", "model_name": "MQi", "type": "电动自行车", "price_range": "2000-3000"}
        ]
        
        await vehicle_model.bulk_create(db, objs_in=test_data)
        
        # 测试筛选查询
        result = await vehicle_model.get_paginated(
            db,
            filters={"brand": "小牛"},
            page=1,
            size=10
        )
        
        assert result["total"] >= 2
        assert all(item.brand == "小牛" for item in result["items"])
        
        # 测试搜索查询
        search_result = await vehicle_model.search_models(
            db,
            query="NQi",
            page=1,
            size=10
        )
        
        assert search_result["total"] >= 1
        assert any("NQi" in item.model_name for item in search_result["items"])
    
    @pytest.mark.asyncio
    async def test_cache_functionality(self, db: AsyncSession):
        """测试Redis缓存功能"""
        from app.core.cache import CacheManager, clear_all_cache
        
        # 清理缓存
        await clear_all_cache()
        
        # 创建测试数据
        create_data = VehicleModelCreate(
            brand="缓存测试",
            model_name="缓存车型",
            type="电动自行车"
        )
        
        created_model = await vehicle_model.create(db, obj_in=create_data)
        model_id = created_model.model_id
        
        # 测试缓存管理器
        cache_key = "test_key"
        test_value = {"test": "data"}
        
        # 设置缓存
        await CacheManager.set(cache_key, test_value, expire=60)
        
        # 获取缓存
        cached_value = await CacheManager.get(cache_key)
        assert cached_value == test_value
        
        # 检查存在
        exists = await CacheManager.exists(cache_key)
        assert exists is True
        
        # 删除缓存
        await CacheManager.delete(cache_key)
        deleted_value = await CacheManager.get(cache_key)
        assert deleted_value is None