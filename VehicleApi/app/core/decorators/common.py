# 标准库
import logging
from functools import wraps
from typing import Callable, Any

# 第三方库
from sqlalchemy.ext.asyncio import AsyncSession

logger = logging.getLogger(__name__)

def transactional(func: Callable) -> Callable:
    """事务装饰器，自动处理数据库事务"""
    @wraps(func)
    async def wrapper(*args, **kwargs) -> Any:
        # 查找AsyncSession参数
        db_session = None
        for arg in args:
            if isinstance(arg, AsyncSession):
                db_session = arg
                break
        
        if 'db' in kwargs and isinstance(kwargs['db'], AsyncSession):
            db_session = kwargs['db']
        
        if not db_session:
            raise ValueError("No AsyncSession found in function arguments")
        
        try:
            result = await func(*args, **kwargs)
            await db_session.commit()
            return result
        except Exception as e:
            await db_session.rollback()
            logger.error(f"Transaction failed: {str(e)}")
            raise
    
    return wrapper

def with_db_session(func: Callable) -> Callable:
    """数据库会话装饰器，确保会话正确关闭"""
    @wraps(func)
    async def wrapper(*args, **kwargs) -> Any:
        try:
            return await func(*args, **kwargs)
        finally:
            # 会话由依赖注入管理，这里只做日志记录
            logger.debug(f"Database operation completed: {func.__name__}")
    
    return wrapper