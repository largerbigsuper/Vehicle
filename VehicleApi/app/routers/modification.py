from fastapi import APIRouter, Depends, Query, Request
from sqlalchemy.ext.asyncio import AsyncSession
from typing import Optional
from ..database import get_async_db
from ..schemas.modification_knowledge import ModificationKnowledgeCreate, ModificationKnowledgeResponse
from ..schemas.responses import SuccessResponse, PaginatedResponse
from ..core.auth.decorators import require_admin
from ..services.modification_knowledge import ModificationKnowledgeService
from ..core.response_wrapper import api_response, paginated_api_response

router = APIRouter(prefix="/modification")

@router.get("/", response_model=PaginatedResponse[ModificationKnowledgeResponse])
@paginated_api_response("获取改装知识列表成功")
async def get_modification_knowledge(
    request: Request,
    category: Optional[str] = Query(None),
    page: int = Query(1, ge=1),
    size: int = Query(20, ge=1, le=100),
    sort_by: str = Query("date", regex="^(date|views)$"),
    db: AsyncSession = Depends(get_async_db)
):
    service = ModificationKnowledgeService(db)
    return await service.get_knowledge_list(
        category=category,
        page=page,
        size=size,
        sort_by=sort_by
    )

@router.get("/{mod_id}", response_model=SuccessResponse[ModificationKnowledgeResponse])
@api_response("获取改装知识详情成功")
async def get_modification_item(
    mod_id: int, 
    request: Request,
    db: AsyncSession = Depends(get_async_db)
):
    service = ModificationKnowledgeService(db)
    return await service.get_knowledge_by_id(mod_id=mod_id)

@router.post("/", response_model=SuccessResponse[ModificationKnowledgeResponse])
@api_response("创建改装知识成功")
async def create_modification_knowledge(
    knowledge: ModificationKnowledgeCreate,
    request: Request,
    db: AsyncSession = Depends(get_async_db),
    current_user = Depends(require_admin)
):
    service = ModificationKnowledgeService(db)
    return await service.create(knowledge)

@router.get("/search/", response_model=PaginatedResponse[ModificationKnowledgeResponse])
@paginated_api_response("搜索改装知识成功")
async def search_modification_knowledge(
    request: Request,
    q: str = Query(..., min_length=1),
    category: Optional[str] = Query(None),
    page: int = Query(1, ge=1),
    size: int = Query(20, ge=1, le=100),
    db: AsyncSession = Depends(get_async_db)
):
    service = ModificationKnowledgeService(db)
    return await service.search_knowledge(
        query=q,
        category=category,
        page=page,
        size=size
    )