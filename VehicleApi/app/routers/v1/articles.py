"""
文章管理路由
"""
from typing import Optional
from fastapi import APIRouter, Depends, Query

from ...core.auth.decorators import get_current_active_user
from ...core.handlers.response_wrapper import api_response
from ...core.dependencies import get_article_service
from ...models.user import User
from ...schemas.article import (
    ArticleCreate, ArticleUpdate, ArticleResponse, ArticleListResponse,
    ArticleStatusUpdate, ArticlePublish, ArticleStatsResponse
)
from ...core.responses import SuccessResponse
from ...services.article import ArticleService

router = APIRouter(prefix="/articles", tags=["文章管理"])

@router.post("/", response_model=SuccessResponse[ArticleResponse])
@api_response("文章创建成功")
async def create_article(
    article_data: ArticleCreate,
    current_user: User = Depends(get_current_active_user),
    article_service: ArticleService = Depends(get_article_service)
):
    """创建文章"""
    return await article_service.create_article(article_data)

@router.get("/", response_model=SuccessResponse[ArticleListResponse])
@api_response("获取文章列表成功")
async def get_articles(
    page: int = Query(1, ge=1, description="页码"),
    page_size: int = Query(20, ge=1, le=100, description="每页数量"),
    article_type: Optional[str] = Query(None, pattern="^(news|maintenance|modification)$", description="文章类型"),
    category: Optional[str] = Query(None, description="分类"),
    keyword: Optional[str] = Query(None, description="搜索关键词"),
    article_service: ArticleService = Depends(get_article_service)
):
    """获取文章列表"""
    return await article_service.get_articles(
        page=page,
        page_size=page_size,
        article_type=article_type,
        category=category,
        keyword=keyword
    )

@router.get("/news", response_model=SuccessResponse[ArticleListResponse])
@api_response("获取新闻列表成功")
async def get_news(
    page: int = Query(1, ge=1, description="页码"),
    page_size: int = Query(20, ge=1, le=100, description="每页数量"),
    category: Optional[str] = Query(None, description="分类"),
    keyword: Optional[str] = Query(None, description="搜索关键词"),
    sort_by: Optional[str] = Query("time", pattern="^(time|popularity|views)$", description="排序方式"),
    article_service: ArticleService = Depends(get_article_service)
):
    """获取新闻列表"""
    return await article_service.get_news(
        page=page,
        page_size=page_size,
        category=category,
        keyword=keyword,
        sort_by=sort_by
    )

@router.get("/maintenance", response_model=SuccessResponse[ArticleListResponse])
@api_response("获取维护指南列表成功")
async def get_maintenance_articles(
    page: int = Query(1, ge=1, description="页码"),
    page_size: int = Query(20, ge=1, le=100, description="每页数量"),
    category: Optional[str] = Query(None, description="分类"),
    keyword: Optional[str] = Query(None, description="搜索关键词"),
    sort_by: Optional[str] = Query("latest", pattern="^(latest|popular)$", description="排序方式"),
    article_service: ArticleService = Depends(get_article_service)
):
    """获取维护指南列表"""
    return await article_service.get_maintenance_articles(
        page=page,
        page_size=page_size,
        category=category,
        keyword=keyword,
        sort_by=sort_by
    )

@router.get("/modification", response_model=SuccessResponse[ArticleListResponse])
@api_response("获取改装知识列表成功")
async def get_modification_articles(
    page: int = Query(1, ge=1, description="页码"),
    page_size: int = Query(20, ge=1, le=100, description="每页数量"),
    category: Optional[str] = Query(None, description="分类"),
    keyword: Optional[str] = Query(None, description="搜索关键词"),
    sort_by: Optional[str] = Query("latest", pattern="^(latest|popular|views)$", description="排序方式"),
    article_service: ArticleService = Depends(get_article_service)
):
    """获取改装知识列表"""
    return await article_service.get_modification_articles(
        page=page,
        page_size=page_size,
        category=category,
        keyword=keyword,
        sort_by=sort_by
    )

@router.get("/categories", response_model=SuccessResponse[list[str]])
@api_response("获取文章分类成功")
async def get_article_categories(
    article_type: Optional[str] = Query(None, pattern="^(news|maintenance|modification)$", description="文章类型"),
    article_service: ArticleService = Depends(get_article_service)
):
    """获取文章分类列表"""
    return await article_service.get_categories(article_type)

@router.get("/{article_id}", response_model=SuccessResponse[ArticleResponse])
@api_response("获取文章详情成功")
async def get_article(
    article_id: str,
    article_service: ArticleService = Depends(get_article_service)
):
    """获取文章详情"""
    return await article_service.get_article(article_id)

@router.put("/{article_id}", response_model=SuccessResponse[ArticleResponse])
@api_response("文章更新成功")
async def update_article(
    article_id: str,
    article_data: ArticleUpdate,
    current_user: User = Depends(get_current_active_user),
    article_service: ArticleService = Depends(get_article_service)
):
    """更新文章"""
    return await article_service.update_article(article_id, article_data)

@router.delete("/{article_id}", response_model=SuccessResponse[bool])
@api_response("文章删除成功")
async def delete_article(
    article_id: str,
    current_user: User = Depends(get_current_active_user),
    article_service: ArticleService = Depends(get_article_service)
):
    """软删除文章"""
    return await article_service.delete_article(article_id)

@router.patch("/{article_id}/status", response_model=SuccessResponse[ArticleResponse])
@api_response("文章状态更新成功")
async def update_article_status(
    article_id: str,
    status_data: ArticleStatusUpdate,
    current_user: User = Depends(get_current_active_user),
    article_service: ArticleService = Depends(get_article_service)
):
    """更新文章状态"""
    return await article_service.update_article_status(article_id, status_data, current_user.username)

@router.post("/{article_id}/publish", response_model=SuccessResponse[ArticleResponse])
@api_response("文章发布成功")
async def publish_article(
    article_id: str,
    publish_data: ArticlePublish,
    current_user: User = Depends(get_current_active_user),
    article_service: ArticleService = Depends(get_article_service)
):
    """发布文章"""
    return await article_service.publish_article(article_id, publish_data)

@router.post("/{article_id}/view", response_model=SuccessResponse[bool])
@api_response("浏览数更新成功")
async def increment_view_count(
    article_id: str,
    article_service: ArticleService = Depends(get_article_service)
):
    """增加浏览数"""
    return await article_service.increment_view_count(article_id)

@router.post("/{article_id}/share", response_model=SuccessResponse[bool])
@api_response("分享数更新成功")
async def increment_share_count(
    article_id: str,
    article_service: ArticleService = Depends(get_article_service)
):
    """增加分享数"""
    return await article_service.increment_share_count(article_id)

@router.get("/stats/overview", response_model=SuccessResponse[ArticleStatsResponse])
@api_response("获取文章统计成功")
async def get_article_stats(
    current_user: User = Depends(get_current_active_user),
    article_service: ArticleService = Depends(get_article_service)
):
    """获取文章统计数据"""
    return await article_service.get_article_stats()