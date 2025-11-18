"""性能监控相关接口"""

# 标准库
from typing import Dict, List, Any

# 第三方库
from fastapi import APIRouter, Depends, Request
from sqlalchemy.ext.asyncio import AsyncSession

from ...database import get_async_db
from ...core.query_analyzer import query_analyzer, explain_query, analyze_table_stats, get_index_recommendations
from ...core.response_wrapper import api_response
from ...schemas.responses import SuccessResponse
from ...auth import get_current_user

router = APIRouter(prefix="/monitoring")

@router.get("/query-stats", response_model=SuccessResponse[Dict[str, Any]])
@api_response("查询统计获取成功")
async def get_query_statistics(
    request: Request,
    current_user = Depends(get_current_user)
):
    """获取查询统计信息"""
    # 只有管理员可以查看
    if current_user.role != "admin":
        from ..core.exceptions import PermissionException
        raise PermissionException("只有管理员可以查看查询统计")
    
    stats = query_analyzer.get_query_stats()
    return stats

@router.get("/slow-queries", response_model=SuccessResponse[List[Dict[str, Any]]])
@api_response("慢查询记录获取成功")
async def get_slow_queries(
    request: Request,
    limit: int = 10,
    current_user = Depends(get_current_user)
):
    """获取慢查询记录"""
    if current_user.role != "admin":
        from ..core.exceptions import PermissionException
        raise PermissionException("只有管理员可以查看慢查询")
    
    slow_queries = query_analyzer.get_slow_queries(limit)
    return slow_queries

@router.post("/explain-query", response_model=SuccessResponse[Dict[str, Any]])
@api_response("查询分析完成")
async def explain_sql_query(
    request: Request,
    query_data: Dict[str, str],
    db: AsyncSession = Depends(get_async_db),
    current_user = Depends(get_current_user)
):
    """分析SQL查询执行计划"""
    if current_user.role != "admin":
        from ..core.exceptions import PermissionException
        raise PermissionException("只有管理员可以执行查询分析")
    
    query_sql = query_data.get("query", "")
    if not query_sql:
        from ..core.exceptions import ValidationException
        raise ValidationException("查询SQL不能为空")
    
    result = await explain_query(db, query_sql)
    return result

@router.get("/table-stats/{table_name}", response_model=SuccessResponse[Dict[str, Any]])
@api_response("表统计信息获取成功")
async def get_table_statistics(
    request: Request,
    table_name: str,
    db: AsyncSession = Depends(get_async_db),
    current_user = Depends(get_current_user)
):
    """获取表统计信息"""
    if current_user.role != "admin":
        from ..core.exceptions import PermissionException
        raise PermissionException("只有管理员可以查看表统计")
    
    # 验证表名（安全检查）
    allowed_tables = [
        "vehicle_models", "users", "news", "second_hand_vehicles", 
        "news_model_relations", "maintenance_guides", "modification_knowledge"
    ]
    
    if table_name not in allowed_tables:
        from ..core.exceptions import ValidationException
        raise ValidationException(f"不允许查询表: {table_name}")
    
    stats = await analyze_table_stats(db, table_name)
    return stats

@router.get("/index-recommendations", response_model=SuccessResponse[List[Dict[str, Any]]])
@api_response("索引建议获取成功")
async def get_index_suggestions(
    request: Request,
    db: AsyncSession = Depends(get_async_db),
    current_user = Depends(get_current_user)
):
    """获取索引优化建议"""
    if current_user.role != "admin":
        from ..core.exceptions import PermissionException
        raise PermissionException("只有管理员可以查看索引建议")
    
    recommendations = await get_index_recommendations(db)
    return recommendations

@router.post("/reset-stats", response_model=SuccessResponse[None])
@api_response("查询统计已重置")
async def reset_query_statistics(
    request: Request,
    current_user = Depends(get_current_user)
):
    """重置查询统计信息"""
    if current_user.role != "admin":
        from ..core.exceptions import PermissionException
        raise PermissionException("只有管理员可以重置统计")
    
    query_analyzer.reset_stats()
    return None

@router.get("/performance-summary", response_model=SuccessResponse[Dict[str, Any]])
@api_response("性能摘要获取成功")
async def get_performance_summary(
    request: Request,
    current_user = Depends(get_current_user)
):
    """获取性能摘要"""
    if current_user.role != "admin":
        from ..core.exceptions import PermissionException
        raise PermissionException("只有管理员可以查看性能摘要")
    
    stats = query_analyzer.get_query_stats()
    slow_queries = query_analyzer.get_slow_queries(5)
    
    # 计算摘要信息
    total_queries = sum(stat['total_count'] for stat in stats.values())
    avg_response_time = sum(stat['avg_time'] for stat in stats.values()) / len(stats) if stats else 0
    slowest_query = max(stats.items(), key=lambda x: x[1]['max_time']) if stats else None
    
    summary = {
        "total_queries": total_queries,
        "avg_response_time": round(avg_response_time, 2),
        "slowest_query": {
            "name": slowest_query[0],
            "max_time": slowest_query[1]['max_time']
        } if slowest_query else None,
        "slow_queries_count": len(slow_queries),
        "query_types": len(stats)
    }
    
    return summary