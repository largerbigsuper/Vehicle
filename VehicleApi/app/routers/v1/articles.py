"""
文章管理路由
"""
from typing import Optional
from fastapi import APIRouter, Depends, Query

from ...core.auth.decorators import get_current_active_user
from ...core.response_wrapper import api_response
from ...dependencies import get_article_service
from ...models.user import User
from ...schemas.article import ArticleCreate, ArticleUpdate, ArticleResponse, ArticleListResponse
from ...schemas.responses import SuccessResponse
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
    article_service: ArticleService = Depends(get_article_service)
):
    """获取新闻列表"""
    return await article_service.get_news(
        page=page,
        page_size=page_size,
        category=category,
        keyword=keyword
    )

@router.get("/maintenance", response_model=SuccessResponse[ArticleListResponse])
@api_response("获取维护指南列表成功")
async def get_maintenance_articles(
    page: int = Query(1, ge=1, description="页码"),
    page_size: int = Query(20, ge=1, le=100, description="每页数量"),
    category: Optional[str] = Query(None, description="分类"),
    keyword: Optional[str] = Query(None, description="搜索关键词"),
    article_service: ArticleService = Depends(get_article_service)
):
    """获取维护指南列表"""
    return await article_service.get_maintenance_articles(
        page=page,
        page_size=page_size,
        category=category,
        keyword=keyword
    )

@router.get("/modification", response_model=SuccessResponse[ArticleListResponse])
@api_response("获取改装知识列表成功")
async def get_modification_articles(
    page: int = Query(1, ge=1, description="页码"),
    page_size: int = Query(20, ge=1, le=100, description="每页数量"),
    category: Optional[str] = Query(None, description="分类"),
    keyword: Optional[str] = Query(None, description="搜索关键词"),
    article_service: ArticleService = Depends(get_article_service)
):
    """获取改装知识列表"""
    return await article_service.get_modification_articles(
        page=page,
        page_size=page_size,
        category=category,
        keyword=keyword
    )

@router.get("/{article_id}", response_model=SuccessResponse[ArticleResponse])
@api_response("获取文章详情成功")
async def get_article(
    article_id: int,
    article_service: ArticleService = Depends(get_article_service)
):
    """获取文章详情"""
    return await article_service.get_article(article_id)

@router.put("/{article_id}", response_model=SuccessResponse[ArticleResponse])
@api_response("文章更新成功")
async def update_article(
    article_id: int,
    article_data: ArticleUpdate,
    current_user: User = Depends(get_current_active_user),
    article_service: ArticleService = Depends(get_article_service)
):
    """更新文章"""
    return await article_service.update_article(article_id, article_data)

@router.delete("/{article_id}", response_model=SuccessResponse[bool])
@api_response("文章删除成功")
async def delete_article(
    article_id: int,
    current_user: User = Depends(get_current_active_user),
    article_service: ArticleService = Depends(get_article_service)
):
    """删除文章"""
    return await article_service.delete_article(article_id)