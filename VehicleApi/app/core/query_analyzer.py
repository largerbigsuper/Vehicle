"""
查询性能分析器
"""
import time
import logging
from typing import Dict, List, Any, Optional
from datetime import datetime, timedelta
from collections import defaultdict
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import text

logger = logging.getLogger(__name__)

class QueryAnalyzer:
    """查询性能分析器"""
    
    def __init__(self):
        self.query_stats: Dict[str, Dict[str, Any]] = defaultdict(lambda: {
            'total_count': 0,
            'total_time': 0.0,
            'avg_time': 0.0,
            'min_time': float('inf'),
            'max_time': 0.0,
            'slow_queries': []
        })
        self.slow_query_threshold = 0.1  # 100ms
        self.max_slow_queries = 100
    
    def record_query(self, query_type: str, execution_time: float, query_sql: str = None):
        """记录查询执行时间"""
        stats = self.query_stats[query_type]
        stats['total_count'] += 1
        stats['total_time'] += execution_time
        stats['avg_time'] = stats['total_time'] / stats['total_count']
        stats['min_time'] = min(stats['min_time'], execution_time)
        stats['max_time'] = max(stats['max_time'], execution_time)
        
        # 记录慢查询
        if execution_time > self.slow_query_threshold:
            slow_query = {
                'query_type': query_type,
                'execution_time': execution_time,
                'query_sql': query_sql[:500] if query_sql else None,  # 截取前500字符
                'timestamp': datetime.utcnow().isoformat()
            }
            stats['slow_queries'].append(slow_query)
            
            # 限制慢查询记录数量
            if len(stats['slow_queries']) > self.max_slow_queries:
                stats['slow_queries'] = stats['slow_queries'][-self.max_slow_queries:]
            
            logger.warning(f"Slow query detected: {query_type} took {execution_time:.3f}s")
    
    def get_query_stats(self) -> Dict[str, Any]:
        """获取查询统计信息"""
        return dict(self.query_stats)
    
    def get_slow_queries(self, limit: int = 10) -> List[Dict[str, Any]]:
        """获取慢查询记录"""
        all_slow_queries = []
        for stats in self.query_stats.values():
            all_slow_queries.extend(stats['slow_queries'])
        
        # 按执行时间排序
        all_slow_queries.sort(key=lambda x: x['execution_time'], reverse=True)
        return all_slow_queries[:limit]
    
    def reset_stats(self):
        """重置统计信息"""
        self.query_stats.clear()
        logger.info("Query statistics reset")

# 全局查询分析器实例
query_analyzer = QueryAnalyzer()

class QueryMonitorMixin:
    """查询监控混入类"""
    
    async def execute_with_monitoring(self, db: AsyncSession, query, params=None, query_type: str = "unknown"):
        """执行查询并监控性能"""
        start_time = time.time()
        try:
            if hasattr(query, 'compile'):
                # SQLAlchemy查询对象
                result = await db.execute(query, params)
                query_sql = str(query.compile(compile_kwargs={"literal_binds": True}))
            else:
                # 原生SQL字符串
                result = await db.execute(text(query), params)
                query_sql = str(query)
            
            execution_time = time.time() - start_time
            query_analyzer.record_query(query_type, execution_time, query_sql)
            
            return result
        except Exception as e:
            execution_time = time.time() - start_time
            query_analyzer.record_query(f"{query_type}_error", execution_time)
            logger.error(f"Query execution failed: {query_type}, time: {execution_time:.3f}s, error: {str(e)}")
            raise

async def explain_query(db: AsyncSession, query_sql: str) -> Dict[str, Any]:
    """分析查询执行计划"""
    try:
        # 执行EXPLAIN
        explain_result = await db.execute(text(f"EXPLAIN {query_sql}"))
        explain_rows = explain_result.fetchall()
        
        # 执行EXPLAIN ANALYZE（如果支持）
        analyze_result = None
        try:
            analyze_result = await db.execute(text(f"EXPLAIN ANALYZE {query_sql}"))
            analyze_rows = analyze_result.fetchall()
        except Exception:
            analyze_rows = None
        
        return {
            "query": query_sql,
            "explain": [dict(row._mapping) for row in explain_rows],
            "analyze": [dict(row._mapping) for row in analyze_rows] if analyze_rows else None,
            "timestamp": datetime.utcnow().isoformat()
        }
    except Exception as e:
        logger.error(f"Failed to explain query: {str(e)}")
        return {
            "query": query_sql,
            "error": str(e),
            "timestamp": datetime.utcnow().isoformat()
        }

async def analyze_table_stats(db: AsyncSession, table_name: str) -> Dict[str, Any]:
    """分析表统计信息"""
    try:
        # 获取表行数
        count_result = await db.execute(text(f"SELECT COUNT(*) as row_count FROM {table_name}"))
        row_count = count_result.scalar()
        
        # 获取表大小信息（MySQL）
        size_query = """
        SELECT 
            table_name,
            ROUND(((data_length + index_length) / 1024 / 1024), 2) AS size_mb,
            ROUND((data_length / 1024 / 1024), 2) AS data_mb,
            ROUND((index_length / 1024 / 1024), 2) AS index_mb,
            table_rows
        FROM information_schema.tables 
        WHERE table_schema = DATABASE() AND table_name = :table_name
        """
        
        size_result = await db.execute(text(size_query), {"table_name": table_name})
        size_info = size_result.fetchone()
        
        return {
            "table_name": table_name,
            "row_count": row_count,
            "size_info": dict(size_info._mapping) if size_info else None,
            "timestamp": datetime.utcnow().isoformat()
        }
    except Exception as e:
        logger.error(f"Failed to analyze table {table_name}: {str(e)}")
        return {
            "table_name": table_name,
            "error": str(e),
            "timestamp": datetime.utcnow().isoformat()
        }

async def get_index_recommendations(db: AsyncSession) -> List[Dict[str, Any]]:
    """获取索引优化建议"""
    recommendations = []
    
    try:
        # 查找缺少索引的外键
        fk_query = """
        SELECT 
            TABLE_NAME,
            COLUMN_NAME,
            REFERENCED_TABLE_NAME,
            REFERENCED_COLUMN_NAME
        FROM information_schema.KEY_COLUMN_USAGE 
        WHERE REFERENCED_TABLE_SCHEMA = DATABASE()
        AND TABLE_SCHEMA = DATABASE()
        """
        
        fk_result = await db.execute(text(fk_query))
        foreign_keys = fk_result.fetchall()
        
        for fk in foreign_keys:
            # 检查是否已有索引
            index_query = """
            SELECT COUNT(*) as index_count
            FROM information_schema.STATISTICS 
            WHERE TABLE_SCHEMA = DATABASE() 
            AND TABLE_NAME = :table_name 
            AND COLUMN_NAME = :column_name
            """
            
            index_result = await db.execute(text(index_query), {
                "table_name": fk.TABLE_NAME,
                "column_name": fk.COLUMN_NAME
            })
            index_count = index_result.scalar()
            
            if index_count == 0:
                recommendations.append({
                    "type": "missing_foreign_key_index",
                    "table": fk.TABLE_NAME,
                    "column": fk.COLUMN_NAME,
                    "suggestion": f"CREATE INDEX idx_{fk.TABLE_NAME}_{fk.COLUMN_NAME} ON {fk.TABLE_NAME}({fk.COLUMN_NAME})",
                    "reason": "Foreign key without index can cause slow JOINs"
                })
        
        return recommendations
    except Exception as e:
        logger.error(f"Failed to get index recommendations: {str(e)}")
        return [{"error": str(e)}]