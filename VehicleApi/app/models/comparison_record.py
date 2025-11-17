# 标准库
from typing import List, Optional

# 第三方库
from sqlalchemy import String, ForeignKey, JSON
from sqlalchemy.orm import Mapped, mapped_column

# 本地应用
from ..database import Base
from .mixins import TimestampMixin

class ComparisonRecord(Base, TimestampMixin):
    """车型对比记录表"""
    __tablename__ = "comparison_records"
    __table_args__ = {'comment': '车型对比记录表'}
    
    id: Mapped[int] = mapped_column(primary_key=True, index=True, comment="对比记录ID")
    user_id: Mapped[Optional[int]] = mapped_column(ForeignKey("users.id"), comment="用户ID")
    model_ids: Mapped[Optional[List[int]]] = mapped_column(JSON, comment="对比车型ID列表")
    export_url: Mapped[Optional[str]] = mapped_column(String(255), comment="导出文件URL地址")