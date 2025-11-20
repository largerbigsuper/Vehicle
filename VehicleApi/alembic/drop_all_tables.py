#!/usr/bin/env python3
"""
快速删除所有表的脚本
使用忽略约束方法，先禁用外键约束，然后删除所有表
"""

import os
import sys
from pathlib import Path

# 设置项目路径
project_root = Path(__file__).parent.parent
os.chdir(project_root)
sys.path.insert(0, str(project_root))

from sqlalchemy import create_engine, text
from app.config import settings

def drop_all_tables():
    """删除所有表，忽略外键约束"""
    # 创建同步引擎
    engine = create_engine(settings.database_url)
    
    with engine.connect() as conn:
        # 禁用外键约束检查
        conn.execute(text("SET FOREIGN_KEY_CHECKS = 0"))
        
        # 获取所有表名
        result = conn.execute(text("SHOW TABLES"))
        tables = [row[0] for row in result]
        
        # 删除所有表
        for table in tables:
            print(f"删除表: {table}")
            conn.execute(text(f"DROP TABLE IF EXISTS `{table}`"))
        
        # 重新启用外键约束检查
        conn.execute(text("SET FOREIGN_KEY_CHECKS = 1"))
        
        # 提交事务
        conn.commit()
        
        print(f"成功删除 {len(tables)} 个表")

if __name__ == "__main__":
    print("警告: 此操作将删除所有数据库表!")
    confirm = input("确认继续? (yes/no): ")
    
    if confirm.lower() == 'yes':
        drop_all_tables()
        print("所有表已删除完成")
    else:
        print("操作已取消")