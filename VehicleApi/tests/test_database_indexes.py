import pytest
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import text, inspect
from app.core.query_analyzer import query_analyzer, QueryAnalyzer
from app.models import VehicleModel, User, News, SecondHandVehicle

class TestDatabaseIndexes:
    """测试数据库索引"""
    
    @pytest.mark.asyncio
    async def test_vehicle_model_indexes(self, db: AsyncSession):
        """测试车型表索引"""
        # 检查索引是否存在
        inspector = inspect(db.bind)
        indexes = await inspector.get_indexes('vehicle_models')
        
        expected_indexes = [
            'idx_vehicle_brand_type',
            'idx_vehicle_type_created',
            'idx_vehicle_brand_created'
        ]
        
        index_names = [idx['name'] for idx in indexes]
        for expected_idx in expected_indexes:
            assert expected_idx in index_names, f"Missing index: {expected_idx}"
    
    @pytest.mark.asyncio
    async def test_user_indexes(self, db: AsyncSession):
        """测试用户表索引"""
        inspector = inspect(db.bind)
        indexes = await inspector.get_indexes('users')
        
        expected_indexes = [
            'idx_user_role_created',
            'idx_user_login_date'
        ]
        
        index_names = [idx['name'] for idx in indexes]
        for expected_idx in expected_indexes:
            assert expected_idx in index_names, f"Missing index: {expected_idx}"
    
    @pytest.mark.asyncio
    async def test_news_indexes(self, db: AsyncSession):
        """测试新闻表索引"""
        inspector = inspect(db.bind)
        indexes = await inspector.get_indexes('news')
        
        expected_indexes = [
            'idx_news_category_created',
            'idx_news_author_created',
            'idx_news_views_created'
        ]
        
        index_names = [idx['name'] for idx in indexes]
        for expected_idx in expected_indexes:
            assert expected_idx in index_names, f"Missing index: {expected_idx}"
    
    @pytest.mark.asyncio
    async def test_second_hand_vehicle_indexes(self, db: AsyncSession):
        """测试二手车表索引"""
        inspector = inspect(db.bind)
        indexes = await inspector.get_indexes('second_hand_vehicles')
        
        expected_indexes = [
            'idx_secondhand_location_price',
            'idx_secondhand_status_created',
            'idx_secondhand_model_price'
        ]
        
        index_names = [idx['name'] for idx in indexes]
        for expected_idx in expected_indexes:
            assert expected_idx in index_names, f"Missing index: {expected_idx}"
    
    @pytest.mark.asyncio
    async def test_query_performance_with_indexes(self, db: AsyncSession):
        """测试带索引的查询性能"""
        # 测试品牌查询（应该使用brand索引）
        query = text("SELECT * FROM vehicle_models WHERE brand = 'test_brand' LIMIT 10")
        
        import time
        start_time = time.time()
        result = await db.execute(query)
        execution_time = (time.time() - start_time) * 1000
        
        # 查询应该很快（小于100ms）
        assert execution_time < 100, f"Query too slow: {execution_time}ms"
    
    @pytest.mark.asyncio
    async def test_complex_query_performance(self, db: AsyncSession):
        """测试复杂查询性能"""
        # 测试多表JOIN查询
        query = text("""
            SELECT v.brand, v.model_name, COUNT(s.second_hand_id) as second_hand_count
            FROM vehicle_models v
            LEFT JOIN second_hand_vehicles s ON v.model_id = s.model_id
            WHERE v.type = 'electric_bike'
            GROUP BY v.model_id, v.brand, v.model_name
            ORDER BY second_hand_count DESC
            LIMIT 10
        """)
        
        import time
        start_time = time.time()
        result = await db.execute(query)
        execution_time = (time.time() - start_time) * 1000
        
        # 复杂查询应该在合理时间内完成（小于500ms）
        assert execution_time < 500, f"Complex query too slow: {execution_time}ms"

class TestQueryAnalyzer:
    """测试查询分析器"""
    
    def test_query_analyzer_initialization(self):
        """测试查询分析器初始化"""
        analyzer = QueryAnalyzer()
        assert len(analyzer.slow_queries) == 0
        assert len(analyzer.query_stats) == 0
    
    def test_record_query_stats(self):
        """测试查询统计记录"""
        analyzer = QueryAnalyzer()
        
        # 记录几次查询
        analyzer._record_query_stats("test_query", 50.0, True)
        analyzer._record_query_stats("test_query", 100.0, True)
        analyzer._record_query_stats("test_query", 75.0, False)
        
        stats = analyzer.get_query_stats()
        assert "test_query" in stats
        
        query_stats = stats["test_query"]
        assert query_stats["total_count"] == 3
        assert query_stats["success_count"] == 2
        assert query_stats["min_time"] == 50.0
        assert query_stats["max_time"] == 100.0
        assert query_stats["avg_time"] == 75.0  # (50 + 100 + 75) / 3
    
    def test_slow_query_recording(self):
        """测试慢查询记录"""
        analyzer = QueryAnalyzer()
        
        # 记录慢查询
        analyzer._record_slow_query("slow_query", 200.0, (), {})
        analyzer._record_slow_query("another_slow_query", 300.0, (), {})
        
        slow_queries = analyzer.get_slow_queries()
        assert len(slow_queries) == 2
        
        # 应该按执行时间降序排列
        assert slow_queries[0]["execution_time"] == 300.0
        assert slow_queries[1]["execution_time"] == 200.0
    
    def test_query_analyzer_decorator(self):
        """测试查询分析装饰器"""
        analyzer = QueryAnalyzer()
        
        @analyzer.analyze_query("decorated_query")
        async def test_function():
            import asyncio
            await asyncio.sleep(0.01)  # 模拟10ms查询
            return "result"
        
        # 执行装饰的函数
        import asyncio
        result = asyncio.run(test_function())
        
        assert result == "result"
        
        # 检查统计信息
        stats = analyzer.get_query_stats()
        assert "decorated_query" in stats
        assert stats["decorated_query"]["total_count"] == 1
        assert stats["decorated_query"]["success_count"] == 1
    
    def test_reset_stats(self):
        """测试重置统计信息"""
        analyzer = QueryAnalyzer()
        
        # 添加一些数据
        analyzer._record_query_stats("test", 100.0, True)
        analyzer._record_slow_query("slow", 200.0, (), {})
        
        # 重置
        analyzer.reset_stats()
        
        # 验证已清空
        assert len(analyzer.get_query_stats()) == 0
        assert len(analyzer.get_slow_queries()) == 0

class TestIndexOptimization:
    """测试索引优化效果"""
    
    @pytest.mark.asyncio
    async def test_brand_filter_performance(self, db: AsyncSession):
        """测试品牌筛选性能"""
        # 这个查询应该使用brand索引
        query = text("SELECT COUNT(*) FROM vehicle_models WHERE brand = 'test_brand'")
        
        import time
        start_time = time.time()
        result = await db.execute(query)
        execution_time = (time.time() - start_time) * 1000
        
        # 有索引的查询应该很快
        assert execution_time < 50, f"Brand filter query too slow: {execution_time}ms"
    
    @pytest.mark.asyncio
    async def test_composite_index_performance(self, db: AsyncSession):
        """测试复合索引性能"""
        # 这个查询应该使用brand_type复合索引
        query = text("""
            SELECT * FROM vehicle_models 
            WHERE brand = 'test_brand' AND type = 'electric_bike'
            LIMIT 10
        """)
        
        import time
        start_time = time.time()
        result = await db.execute(query)
        execution_time = (time.time() - start_time) * 1000
        
        # 复合索引查询应该很快
        assert execution_time < 50, f"Composite index query too slow: {execution_time}ms"
    
    @pytest.mark.asyncio
    async def test_pagination_performance(self, db: AsyncSession):
        """测试分页查询性能"""
        # 测试大偏移量的分页查询
        query = text("""
            SELECT * FROM vehicle_models 
            ORDER BY created_at DESC
            LIMIT 20 OFFSET 1000
        """)
        
        import time
        start_time = time.time()
        result = await db.execute(query)
        execution_time = (time.time() - start_time) * 1000
        
        # 即使大偏移量，有索引的查询也应该相对较快
        assert execution_time < 200, f"Pagination query too slow: {execution_time}ms"