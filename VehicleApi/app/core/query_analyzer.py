"""查询性能分析工具"""

import time
import logging
from typing import Any, Dict, List, Optional
from functools import wraps
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import text
from ..config import settings

logger = logging.getLogger(__name__)

class QueryAnalyzer:
    """查询性能分析器"""
    
    def __init__(self):
        self.slow_queries: List[Dict[str, Any]] = []
        self.query_stats: Dict[str, Dict[str, Any]] = {}
    
    def analyze_query(self, query_name: str, threshold_ms: float = 100.0):
        """查询性能分析装饰器"""
        def decorator(func):
            @wraps(func)
            async def wrapper(*args, **kwargs):
                start_time = time.time()
                
                try:
                    result = await func(*args, **kwargs)
                    execution_time = (time.time() - start_time) * 1000  # 转换为毫秒
                    
                    # 记录查询统计
                    self._record_query_stats(query_name, execution_time, True)
                    
                    # 记录慢查询
                    if execution_time > threshold_ms:
                        self._record_slow_query(query_name, execution_time, args, kwargs)
                    
                    return result
                    
                except Exception as e:
                    execution_time = (time.time() - start_time) * 1000
                    self._record_query_stats(query_name, execution_time, False)
                    logger.error(f"Query {query_name} failed: {str(e)}")
                    raise
            
            return wrapper
        return decorator
    
    def _record_query_stats(self, query_name: str, execution_time: float, success: bool):
        """记录查询统计信息"""
        if query_name not in self.query_stats:
            self.query_stats[query_name] = {
                'total_count': 0,
                'success_count': 0,
                'total_time': 0.0,
                'min_time': float('inf'),
                'max_time': 0.0,
                'avg_time': 0.0
            }
        
        stats = self.query_stats[query_name]
        stats['total_count'] += 1
        
        if success:
            stats['success_count'] += 1
        
        stats['total_time'] += execution_time
        stats['min_time'] = min(stats['min_time'], execution_time)
        stats['max_time'] = max(stats['max_time'], execution_time)
        stats['avg_time'] = stats['total_time'] / stats['total_count']
    
    def _record_slow_query(self, query_name: str, execution_time: float, args: tuple, kwargs: dict):
        """记录慢查询"""
        slow_query = {
            'query_name': query_name,
            'execution_time': execution_time,
            'timestamp': time.time(),
            'args': str(args),
            'kwargs': str(kwargs)
        }
        
        self.slow_queries.append(slow_query)
        
        # 只保留最近的100条慢查询记录
        if len(self.slow_queries) > 100:
            self.slow_queries = self.slow_queries[-100:]
        
        logger.warning(f"Slow query detected: {query_name} took {execution_time:.2f}ms")
    
    def get_query_stats(self) -> Dict[str, Dict[str, Any]]:
        """获取查询统计信息"""
        return self.query_stats.copy()
    
    def get_slow_queries(self, limit: int = 10) -> List[Dict[str, Any]]:
        """获取慢查询记录"""
        return sorted(
            self.slow_queries,
            key=lambda x: x['execution_time'],
            reverse=True
        )[:limit]
    
    def reset_stats(self):
        """重置统计信息"""
        self.slow_queries.clear()
        self.query_stats.clear()

# 全局查询分析器实例
query_analyzer = QueryAnalyzer()

async def explain_query(db: AsyncSession, query_sql: str) -> Dict[str, Any]:
    """分析查询执行计划"""
    try:
        # PostgreSQL EXPLAIN ANALYZE
        explain_sql = f"EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON) {query_sql}"
        result = await db.execute(text(explain_sql))
        explain_result = result.fetchone()
        
        if explain_result:
            return {
                "query": query_sql,
                "execution_plan": explain_result[0],
                "analysis_time": time.time()
            }
        
        return {"error": "No execution plan available"}
        
    except Exception as e:
        logger.error(f"Failed to explain query: {str(e)}")
        return {"error": str(e)}

async def analyze_table_stats(db: AsyncSession, table_name: str) -> Dict[str, Any]:
    """分析表统计信息"""
    try:
        # 获取表基本信息
        stats_queries = {
            "row_count": f"SELECT COUNT(*) FROM {table_name}",
            "table_size": f"""
                SELECT pg_size_pretty(pg_total_relation_size('{table_name}')) as size,
                       pg_size_pretty(pg_relation_size('{table_name}')) as table_size,
                       pg_size_pretty(pg_total_relation_size('{table_name}') - pg_relation_size('{table_name}')) as index_size
            """,
            "index_usage": f"""
                SELECT schemaname, tablename, indexname, idx_tup_read, idx_tup_fetch
                FROM pg_stat_user_indexes 
                WHERE tablename = '{table_name}'
            """
        }
        
        results = {}
        for stat_name, sql in stats_queries.items():
            try:
                result = await db.execute(text(sql))
                results[stat_name] = result.fetchall()
            except Exception as e:
                results[stat_name] = f"Error: {str(e)}"
        
        return {
            "table_name": table_name,
            "statistics": results,
            "analysis_time": time.time()
        }
        
    except Exception as e:
        logger.error(f"Failed to analyze table {table_name}: {str(e)}")
        return {"error": str(e)}

async def get_index_recommendations(db: AsyncSession) -> List[Dict[str, Any]]:
    """获取索引建议"""
    try:
        # 查找缺失索引的查询
        missing_indexes_sql = """
            SELECT schemaname, tablename, attname, n_distinct, correlation
            FROM pg_stats 
            WHERE schemaname = 'public' 
            AND n_distinct > 100
            ORDER BY n_distinct DESC
            LIMIT 10
        """
        
        result = await db.execute(text(missing_indexes_sql))
        missing_indexes = result.fetchall()
        
        recommendations = []
        for row in missing_indexes:
            recommendations.append({
                "table": row.tablename,
                "column": row.attname,
                "distinct_values": row.n_distinct,
                "correlation": row.correlation,
                "recommendation": f"CREATE INDEX idx_{row.tablename}_{row.attname} ON {row.tablename} ({row.attname});"
            })
        
        return recommendations
        
    except Exception as e:
        logger.error(f"Failed to get index recommendations: {str(e)}")
        return []

class QueryOptimizer:
    """查询优化器"""
    
    @staticmethod
    def optimize_pagination_query(base_query: str, page: int, size: int) -> str:
        """优化分页查询"""
        offset = (page - 1) * size
        
        # 使用LIMIT和OFFSET进行分页
        optimized_query = f"""
            {base_query}
            LIMIT {size} OFFSET {offset}
        """
        
        return optimized_query
    
    @staticmethod
    def add_query_hints(query: str, hints: List[str]) -> str:
        """添加查询提示"""
        if not hints:
            return query
        
        hint_comment = f"/* {', '.join(hints)} */"
        return f"{hint_comment}\n{query}"
    
    @staticmethod
    def optimize_join_order(query: str, table_sizes: Dict[str, int]) -> str:
        """优化JOIN顺序（简化实现）"""
        # 这里可以实现更复杂的JOIN优化逻辑
        # 简化版本：添加注释提示
        if table_sizes:
            sorted_tables = sorted(table_sizes.items(), key=lambda x: x[1])
            hint = f"Join order suggestion: {' -> '.join([t[0] for t in sorted_tables])}"
            return QueryOptimizer.add_query_hints(query, [hint])
        
        return query