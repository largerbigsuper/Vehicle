"""
性能监控中间件和工具
"""
import time
import logging
from typing import Dict, Any, Optional
from datetime import datetime
from fastapi import Request, Response
from starlette.middleware.base import BaseHTTPMiddleware
from ..query_analyzer import query_analyzer

logger = logging.getLogger(__name__)

class PerformanceMonitorMiddleware(BaseHTTPMiddleware):
    """性能监控中间件"""
    
    def __init__(self, app, slow_request_threshold: float = 1.0):
        super().__init__(app)
        self.slow_request_threshold = slow_request_threshold
        self.request_stats: Dict[str, Dict[str, Any]] = {}
    
    async def dispatch(self, request: Request, call_next):
        start_time = time.time()
        
        # 记录请求开始
        request_id = getattr(request.state, 'request_id', 'unknown')
        endpoint = f"{request.method} {request.url.path}"
        
        try:
            response = await call_next(request)
            
            # 计算响应时间
            process_time = time.time() - start_time
            
            # 记录性能数据
            self._record_request_performance(endpoint, process_time, response.status_code)
            
            # 添加性能头
            response.headers["X-Process-Time"] = str(round(process_time, 3))
            
            # 记录慢请求
            if process_time > self.slow_request_threshold:
                logger.warning(
                    f"Slow request detected: {endpoint} took {process_time:.3f}s "
                    f"(request_id: {request_id})"
                )
            
            return response
            
        except Exception as e:
            process_time = time.time() - start_time
            self._record_request_performance(endpoint, process_time, 500, str(e))
            logger.error(f"Request failed: {endpoint}, time: {process_time:.3f}s, error: {str(e)}")
            raise
    
    def _record_request_performance(self, endpoint: str, process_time: float, status_code: int, error: str = None):
        """记录请求性能数据"""
        if endpoint not in self.request_stats:
            self.request_stats[endpoint] = {
                'total_requests': 0,
                'total_time': 0.0,
                'avg_time': 0.0,
                'min_time': float('inf'),
                'max_time': 0.0,
                'error_count': 0,
                'status_codes': {}
            }
        
        stats = self.request_stats[endpoint]
        stats['total_requests'] += 1
        stats['total_time'] += process_time
        stats['avg_time'] = stats['total_time'] / stats['total_requests']
        stats['min_time'] = min(stats['min_time'], process_time)
        stats['max_time'] = max(stats['max_time'], process_time)
        
        # 记录状态码
        if status_code not in stats['status_codes']:
            stats['status_codes'][status_code] = 0
        stats['status_codes'][status_code] += 1
        
        # 记录错误
        if error or status_code >= 400:
            stats['error_count'] += 1
    
    def get_performance_stats(self) -> Dict[str, Any]:
        """获取性能统计数据"""
        return {
            'request_stats': self.request_stats,
            'query_stats': query_analyzer.get_query_stats(),
            'slow_queries': query_analyzer.get_slow_queries(10),
            'timestamp': datetime.utcnow().isoformat()
        }
    
    def reset_stats(self):
        """重置统计数据"""
        self.request_stats.clear()
        query_analyzer.reset_stats()

class DatabasePerformanceMonitor:
    """数据库性能监控器"""
    
    def __init__(self):
        self.connection_stats = {
            'total_connections': 0,
            'active_connections': 0,
            'failed_connections': 0,
            'connection_errors': []
        }
    
    def record_connection_attempt(self, success: bool, error: str = None):
        """记录连接尝试"""
        self.connection_stats['total_connections'] += 1
        
        if success:
            self.connection_stats['active_connections'] += 1
        else:
            self.connection_stats['failed_connections'] += 1
            if error:
                self.connection_stats['connection_errors'].append({
                    'error': error,
                    'timestamp': datetime.utcnow().isoformat()
                })
                
                # 限制错误记录数量
                if len(self.connection_stats['connection_errors']) > 50:
                    self.connection_stats['connection_errors'] = \
                        self.connection_stats['connection_errors'][-50:]
    
    def record_connection_close(self):
        """记录连接关闭"""
        if self.connection_stats['active_connections'] > 0:
            self.connection_stats['active_connections'] -= 1
    
    def get_connection_stats(self) -> Dict[str, Any]:
        """获取连接统计信息"""
        return self.connection_stats.copy()

# 全局性能监控实例
performance_monitor = PerformanceMonitorMiddleware(None)
db_monitor = DatabasePerformanceMonitor()

def get_system_performance_summary() -> Dict[str, Any]:
    """获取系统性能摘要"""
    request_stats = performance_monitor.request_stats
    query_stats = query_analyzer.get_query_stats()
    
    # 计算总体统计
    total_requests = sum(stats['total_requests'] for stats in request_stats.values())
    total_errors = sum(stats['error_count'] for stats in request_stats.values())
    avg_response_time = sum(stats['avg_time'] for stats in request_stats.values()) / len(request_stats) if request_stats else 0
    
    # 找出最慢的端点
    slowest_endpoint = None
    if request_stats:
        slowest_endpoint = max(request_stats.items(), key=lambda x: x[1]['max_time'])
    
    # 查询统计
    total_queries = sum(stats['total_count'] for stats in query_stats.values())
    slow_queries_count = len(query_analyzer.get_slow_queries())
    
    return {
        'summary': {
            'total_requests': total_requests,
            'total_errors': total_errors,
            'error_rate': (total_errors / total_requests * 100) if total_requests > 0 else 0,
            'avg_response_time': round(avg_response_time, 3),
            'slowest_endpoint': {
                'endpoint': slowest_endpoint[0],
                'max_time': slowest_endpoint[1]['max_time']
            } if slowest_endpoint else None
        },
        'database': {
            'total_queries': total_queries,
            'slow_queries_count': slow_queries_count,
            'connection_stats': db_monitor.get_connection_stats()
        },
        'timestamp': datetime.utcnow().isoformat()
    }