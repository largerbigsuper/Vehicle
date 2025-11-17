from fastapi import APIRouter, Depends, Query, Request
from sqlalchemy.ext.asyncio import AsyncSession
from typing import Optional
from ..database import get_async_db
from ..schemas.news import NewsCreate, NewsResponse
from ..schemas.responses import SuccessResponse, PaginatedResponse
from ..core.auth.decorators import get_current_active_user, require_admin
from ..services.news import get_news_service
from ..core.response_wrapper import api_response, paginated_api_response

router = APIRouter(prefix="/news")

@router.get("/", response_model=PaginatedResponse[NewsResponse])
@paginated_api_response("获取新闻列表成功")
async def get_news(
    request: Request,
    category: Optional[str] = Query(None),
    page: int = Query(1, ge=1),
    size: int = Query(20, ge=1, le=100),
    sort_by: str = Query("date", regex="^(date|views)$"),
    db: AsyncSession = Depends(get_async_db)
):
    news_service = get_news_service(db)
    return await news_service.get_news_list(
        category=category,
        page=page,
        size=size,
        sort_by=sort_by
    )

@router.get("/{news_id}", response_model=SuccessResponse[NewsResponse])
@api_response("获取新闻详情成功")
async def get_news_item(
    news_id: int, 
    request: Request,
    db: AsyncSession = Depends(get_async_db)
):
    news_service = get_news_service(db)
    return await news_service.get_news_by_id(news_id=news_id)

@router.post("/", response_model=SuccessResponse[NewsResponse])
@api_response("创建新闻成功")
async def create_news(
    news_data: NewsCreate,
    request: Request,
    db: AsyncSession = Depends(get_async_db),
    current_user = Depends(require_admin)
):
    news_service = get_news_service(db)
    return await news_service.create(news_data)

@router.get("/search/", response_model=PaginatedResponse[NewsResponse])
@paginated_api_response("搜索新闻成功")
async def search_news(
    request: Request,
    q: str = Query(..., min_length=1),
    category: Optional[str] = Query(None),
    page: int = Query(1, ge=1),
    size: int = Query(20, ge=1, le=100),
    db: AsyncSession = Depends(get_async_db)
):
    news_service = get_news_service(db)
    return await news_service.search_news(
        query=q,
        category=category,
        page=page,
        size=size
    )