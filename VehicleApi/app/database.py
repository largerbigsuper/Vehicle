from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from sqlalchemy.orm import DeclarativeBase
from .config import settings

class Base(DeclarativeBase):
    pass

# 异步数据库引擎
try:
    async_engine = create_async_engine(
        settings.database_url.replace("mysql+pymysql://", "mysql+aiomysql://"),
        echo=False,
        pool_pre_ping=True,
        pool_recycle=3600,
    )
except Exception as e:
    # 如果 aiomysql 不可用，使用 sqlite 作为测试
    async_engine = create_async_engine(
        "sqlite+aiosqlite:///./test_async.db",
        echo=False,
    )

# 异步会话工厂
AsyncSessionLocal = async_sessionmaker(
    async_engine, 
    class_=AsyncSession,
    expire_on_commit=False
)

async def get_async_db():
    """获取异步数据库会话"""
    async with AsyncSessionLocal() as session:
        try:
            yield session
        finally:
            await session.close()