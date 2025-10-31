"""
快速删除所有表的脚本
"""
import sys
import os
import asyncio
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from sqlalchemy.ext.asyncio import create_async_engine
from sqlalchemy import text
from app.config import settings

async def drop_all_tables():
    """删除所有表"""
    print("开始删除所有表...")
    
    # 将同步URL转换为异步URL
    async_url = settings.database_url.replace('mysql+pymysql://', 'mysql+aiomysql://')
    engine = create_async_engine(async_url)
    
    try:
        async with engine.begin() as conn:
            # 禁用外键检查
            await conn.execute(text("SET FOREIGN_KEY_CHECKS = 0"))
            
            # 获取所有表名
            result = await conn.execute(text("SHOW TABLES"))
            tables = result.fetchall()
            
            if not tables:
                print("数据库中没有表")
                return
            
            # 删除所有表
            for (table_name,) in tables:
                await conn.execute(text(f"DROP TABLE IF EXISTS `{table_name}`"))
                print(f"删除表: {table_name}")
            
            # 重新启用外键检查
            await conn.execute(text("SET FOREIGN_KEY_CHECKS = 1"))
            
        print(f"成功删除 {len(tables)} 个表")
        
    except Exception as e:
        print(f"删除表失败: {str(e)}")
        raise
    finally:
        await engine.dispose()

if __name__ == "__main__":
    asyncio.run(drop_all_tables())