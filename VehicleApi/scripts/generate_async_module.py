#!/usr/bin/env python3
"""
快速生成异步新模块的脚本
用法: python scripts/generate_async_module.py <module_name> <table_name> <id_field> <table_comment>
示例: python scripts/generate_async_module.py battery batteries battery_id "电池信息表"
"""

import sys
import os
from pathlib import Path

def generate_async_model(module_name: str, table_name: str, id_field: str, table_comment: str):
    """生成异步模型文件"""
    class_name = module_name.title()
    model_content = f'''from sqlalchemy import String, Text
from sqlalchemy.orm import Mapped, mapped_column
from typing import Optional, List
from ..database import Base
from .mixins import TimestampMixin

class {class_name}(Base, TimestampMixin):
    """{table_comment}"""
    __tablename__ = "{table_name}"
    __table_args__ = {{'comment': '{table_comment}'}}
    
    {id_field}: Mapped[int] = mapped_column(primary_key=True, index=True, comment="{class_name}ID")
    title: Mapped[str] = mapped_column(String(200), comment="标题")
    content: Mapped[str] = mapped_column(Text, comment="内容详情")
    author: Mapped[str] = mapped_column(String(50), comment="作者")
    category: Mapped[str] = mapped_column(String(30), index=True, comment="分类")
    tags: Mapped[Optional[List[str]]] = mapped_column(comment="标签列表")
    image_urls: Mapped[Optional[List[str]]] = mapped_column(comment="图片URL列表")
    video_urls: Mapped[Optional[List[str]]] = mapped_column(comment="视频URL列表")
    views: Mapped[int] = mapped_column(default=0, comment="浏览次数")
'''
    
    model_path = Path(f"app/models/{module_name}.py")
    with open(model_path, 'w', encoding='utf-8') as f:
        f.write(model_content)
    print(f"✅ 生成异步模型文件: {model_path}")

def generate_async_schema(module_name: str):
    """生成Pydantic 2.0 schema文件"""
    class_name = module_name.title()
    schema_content = f'''from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

class {class_name}Base(BaseModel):
    title: str
    content: str
    author: str
    category: str
    tags: Optional[List[str]] = []
    image_urls: Optional[List[str]] = []
    video_urls: Optional[List[str]] = []

class {class_name}Create({class_name}Base):
    pass

class {class_name}Response({class_name}Base):
    {module_name}_id: int
    publish_date: datetime
    views: int
    
    model_config = {{"from_attributes": True}}
'''
    
    schema_path = Path(f"app/schemas/{module_name}.py")
    with open(schema_path, 'w', encoding='utf-8') as f:
        f.write(schema_content)
    print(f"✅ 生成Pydantic 2.0 schema文件: {schema_path}")

def generate_async_crud(module_name: str, id_field: str):
    """生成异步CRUD文件"""
    class_name = module_name.title()
    crud_content = f'''from typing import Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from .base import CRUDBase
from ..models.{module_name} import {class_name}
from ..schemas.{module_name} import {class_name}Create, {class_name}Response

class CRUD{class_name}(CRUDBase[{class_name}, {class_name}Create, {class_name}Response]):
    async def get_by_id(self, db: AsyncSession, *, {module_name}_id: int) -> Optional[{class_name}]:
        result = await db.execute(select({class_name}).where({class_name}.{id_field} == {module_name}_id))
        return result.scalar_one_or_none()
    
    async def increment_views(self, db: AsyncSession, *, {module_name}_id: int) -> Optional[{class_name}]:
        item = await self.get_by_id(db, {module_name}_id={module_name}_id)
        if item:
            item.views += 1
            await db.commit()
            await db.refresh(item)
        return item

{module_name} = CRUD{class_name}({class_name})
'''
    
    crud_path = Path(f"app/crud/{module_name}.py")
    with open(crud_path, 'w', encoding='utf-8') as f:
        f.write(crud_content)
    print(f"✅ 生成异步CRUD文件: {crud_path}")

def generate_async_service(module_name: str, id_field: str):
    """生成异步服务文件"""
    class_name = module_name.title()
    service_content = f'''from typing import Optional
from sqlalchemy.ext.asyncio import AsyncSession
from fastapi import HTTPException
from .base import BaseService
from ..crud import {module_name}
from ..schemas import {class_name}Response, PaginatedResponse

class {class_name}Service(BaseService):
    def __init__(self):
        super().__init__({module_name})

    async def get_{module_name}_list(
        self,
        db: AsyncSession,
        *,
        category: Optional[str] = None,
        page: int = 1,
        size: int = 20,
        sort_by: str = "date"
    ) -> PaginatedResponse:
        filters = {{}}
        if category:
            filters["category"] = category
        
        order_by_field = "views" if sort_by == "views" else "publish_date"
        
        return await self.get_paginated_response(
            db,
            page=page,
            size=size,
            filters=filters,
            order_by=order_by_field,
            response_model={class_name}Response
        )

    async def get_{module_name}_by_id(self, db: AsyncSession, *, {module_name}_id: int) -> {class_name}Response:
        item = await {module_name}.get_by_id(db, {module_name}_id={module_name}_id)
        if not item:
            raise HTTPException(status_code=404, detail="{class_name} not found")
        
        # 增加浏览量
        await {module_name}.increment_views(db, {module_name}_id={module_name}_id)
        return item

    async def search_{module_name}(
        self,
        db: AsyncSession,
        *,
        query: str,
        category: Optional[str] = None,
        page: int = 1,
        size: int = 20
    ) -> PaginatedResponse:
        filters = {{}}
        if category:
            filters["category"] = category
        
        return await self.get_paginated_response(
            db,
            page=page,
            size=size,
            filters=filters,
            search_fields=["title", "content"],
            search_query=query,
            order_by="publish_date",
            response_model={class_name}Response
        )

{module_name}_service = {class_name}Service()
'''
    
    service_path = Path(f"app/services/{module_name}.py")
    with open(service_path, 'w', encoding='utf-8') as f:
        f.write(service_content)
    print(f"✅ 生成异步服务文件: {service_path}")

def generate_async_router(module_name: str, id_field: str):
    """生成异步路由文件"""
    class_name = module_name.title()
    router_content = f'''from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from typing import Optional
from ..database import get_db
from ..schemas import {class_name}Create, {class_name}Response, PaginatedResponse
from ..auth import get_current_user
from ..services.{module_name} import {module_name}_service
from ..crud import {module_name}

router = APIRouter(prefix="/{module_name}", tags=["{module_name}"])

@router.get("/", response_model=PaginatedResponse)
async def get_{module_name}_list(
    category: Optional[str] = Query(None),
    page: int = Query(1, ge=1),
    size: int = Query(20, ge=1, le=100),
    sort_by: str = Query("date", regex="^(date|views)$"),
    db: AsyncSession = Depends(get_db)
):
    return await {module_name}_service.get_{module_name}_list(
        db,
        category=category,
        page=page,
        size=size,
        sort_by=sort_by
    )

@router.get("/{{item_id}}", response_model={class_name}Response)
async def get_{module_name}_item(item_id: int, db: AsyncSession = Depends(get_db)):
    return await {module_name}_service.get_{module_name}_by_id(db, {module_name}_id=item_id)

@router.post("/", response_model={class_name}Response)
async def create_{module_name}(
    item_data: {class_name}Create,
    db: AsyncSession = Depends(get_db),
    current_user = Depends(get_current_user)
):
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not enough permissions")
    
    return await {module_name}.create(db, obj_in=item_data)

@router.get("/search/", response_model=PaginatedResponse)
async def search_{module_name}(
    q: str = Query(..., min_length=1),
    category: Optional[str] = Query(None),
    page: int = Query(1, ge=1),
    size: int = Query(20, ge=1, le=100),
    db: AsyncSession = Depends(get_db)
):
    return await {module_name}_service.search_{module_name}(
        db,
        query=q,
        category=category,
        page=page,
        size=size
    )
'''
    
    router_path = Path(f"app/routers/{module_name}.py")
    with open(router_path, 'w', encoding='utf-8') as f:
        f.write(router_content)
    print(f"✅ 生成异步路由文件: {router_path}")

def main():
    if len(sys.argv) != 4:
        print("用法: python scripts/generate_async_module.py <module_name> <table_name> <id_field>")
        print("示例: python scripts/generate_async_module.py battery batteries battery_id")
        sys.exit(1)
    
    module_name = sys.argv[1]
    table_name = sys.argv[2]
    id_field = sys.argv[3]
    
    print(f"🚀 开始生成异步模块: {module_name}")
    
    # 生成各层文件
    generate_async_model(module_name, table_name, id_field)
    generate_async_schema(module_name)
    generate_async_crud(module_name, id_field)
    generate_async_service(module_name, id_field)
    generate_async_router(module_name, id_field)
    
    print(f"\\n✨ 异步模块 {module_name} 生成完成!")
    print("\\n📝 接下来需要手动操作:")
    print(f"1. 在 app/models/__init__.py 中添加: from .{module_name} import {module_name.title()}")
    print(f"2. 在 app/schemas/__init__.py 中添加相关导入")
    print(f"3. 在 app/crud/__init__.py 中添加: from .{module_name} import {module_name}")
    print(f"4. 在 app/services/__init__.py 中添加相关导入")
    print(f"5. 在 app/main.py 中注册路由: app.include_router({module_name}.router)")
    print(f"6. 运行数据库迁移: alembic revision --autogenerate -m 'Add {module_name} table'")

if __name__ == "__main__":
    main()