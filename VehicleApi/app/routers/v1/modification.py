# 标准库
from typing import Optional

# 第三方库
from fastapi import APIRouter, Depends, Query, Request, HTTPException

# 本地应用
from ...core.auth.decorators import require_admin
from ...core.handlers.response_wrapper import api_response, paginated_api_response
from ...core.dependencies import get_modification_knowledge_service
from ...schemas.modification_knowledge import ModificationKnowledgeCreate, ModificationKnowledgeResponse
from ...core.responses import SuccessResponse, PaginatedResponse
from ...core.exceptions import ResourceNotFoundException

router = APIRouter(prefix="/modification")

@router.get("/", response_model=PaginatedResponse[ModificationKnowledgeResponse])
@paginated_api_response("获取改装知识列表成功")
async def get_modification_knowledge(
    request: Request,
    category: Optional[str] = Query(None),
    page: int = Query(1, ge=1),
    size: int = Query(20, ge=1, le=100),
    sort_by: str = Query("date", regex="^(date|views)$"),
    service = Depends(get_modification_knowledge_service)
):
    knowledge_items, total = await service.get_knowledge_paginated(
        page=page,
        size=size,
        category=category,
        sort_by=sort_by
    )
    
    return {
        "items": knowledge_items,
        "total": total,
        "page": page,
        "size": size
    }

@router.get("/{mod_id}", response_model=SuccessResponse[ModificationKnowledgeResponse])
@api_response("获取改装知识详情成功")
async def get_modification_item(
    mod_id: int, 
    request: Request,
    service = Depends(get_modification_knowledge_service)
):
    knowledge = await service.get_by_id(mod_id)
    if not knowledge:
        raise ResourceNotFoundException("改装知识", mod_id)
    return knowledge

@router.post("/", response_model=SuccessResponse[ModificationKnowledgeResponse])
@api_response("创建改装知识成功")
async def create_modification_knowledge(
    knowledge_data: ModificationKnowledgeCreate,
    request: Request,
    current_user = Depends(require_admin),
    service = Depends(get_modification_knowledge_service)
):
    return await service.create_with_validation(knowledge_data)

@router.get("/search/", response_model=PaginatedResponse[ModificationKnowledgeResponse])
@paginated_api_response("搜索改装知识成功")
async def search_modification_knowledge(
    request: Request,
    q: str = Query(..., min_length=1),
    category: Optional[str] = Query(None),
    page: int = Query(1, ge=1),
    size: int = Query(20, ge=1, le=100),
    service = Depends(get_modification_knowledge_service)
):
    knowledge_items, total = await service.search_knowledge(
        keyword=q,
        page=page,
        size=size,
        category=category
    )
    
    return {
        "items": knowledge_items,
        "total": total,
        "page": page,
        "size": size
    }

@router.get("/featured/", response_model=SuccessResponse[list[ModificationKnowledgeResponse]])
@api_response("获取热门改装案例成功")
async def get_featured_modifications(
    request: Request,
    limit: int = Query(3, ge=1, le=10),
    service = Depends(get_modification_knowledge_service)
):
    """获取热门改装案例（首页用）"""
    knowledge_items, _ = await service.get_knowledge_paginated(
        page=1,
        size=limit,
        sort_by="views"
    )
    return knowledge_items