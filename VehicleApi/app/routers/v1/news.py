# 标准库
from typing import Optional

# 第三方库
from fastapi import APIRouter, Depends, Query, Request, HTTPException


# 本地应用
from ...services.news import NewsService
from ...core.auth.decorators import require_admin
from ...core.handlers.response_wrapper import api_response, paginated_api_response
from ...core.dependencies import get_news_service
from ...schemas.news import NewsCreate, NewsResponse
from ...core.responses import SuccessResponse, PaginatedResponse
from ...core.exceptions import ResourceNotFoundException

router = APIRouter(prefix="/news")

@router.get("/", response_model=PaginatedResponse[NewsResponse])
@paginated_api_response("获取新闻列表成功")
async def get_news(
    request: Request,
    category: Optional[str] = Query(None),
    page: int = Query(1, ge=1),
    size: int = Query(20, ge=1, le=100),
    sort_by: str = Query("date", regex="^(date|views)$"),
    news_service: NewsService = Depends(get_news_service)
):
    news_items, total = await news_service.get_news_paginated(
        page=page,
        size=size,
        category=category,
        sort_by=sort_by
    )
    
    return {
        "items": news_items,
        "total": total,
        "page": page,
        "size": size
    }

@router.get("/{news_id}", response_model=SuccessResponse[NewsResponse])
@api_response("获取新闻详情成功")
async def get_news_item(
    news_id: int, 
    request: Request,
    news_service: NewsService = Depends(get_news_service)
):
    news_item = await news_service.get_news_by_id(news_id)
    if not news_item:
        raise ResourceNotFoundException("新闻", news_id)
    return news_item

@router.post("/", response_model=SuccessResponse[NewsResponse])
@api_response("创建新闻成功")
async def create_news(
    news_data: NewsCreate,
    request: Request,
    current_user = Depends(require_admin),
    news_service: NewsService = Depends(get_news_service)
):
    return await news_service.create_with_validation(news_data)

@router.get("/search/", response_model=PaginatedResponse[NewsResponse])
@paginated_api_response("搜索新闻成功")
async def search_news(
    request: Request,
    q: str = Query(..., min_length=1),
    category: Optional[str] = Query(None),
    page: int = Query(1, ge=1),
    size: int = Query(20, ge=1, le=100),
    news_service: NewsService = Depends(get_news_service)
):
    news_items, total = await news_service.search_news(
        keyword=q,
        page=page,
        size=size,
        category=category
    )
    
    return {
        "items": news_items,
        "total": total,
        "page": page,
        "size": size
    }

@router.get("/latest/", response_model=SuccessResponse[list[NewsResponse]])
@api_response("获取最新资讯成功")
async def get_latest_news(
    request: Request,
    limit: int = Query(3, ge=1, le=10),
    news_service: NewsService = Depends(get_news_service)
):
    news_items, _ = await news_service.get_news_paginated(
        page=1,
        size=limit,
        sort_by="date"
    )
    return news_items