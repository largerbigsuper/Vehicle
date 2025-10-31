import os
import sys
from pathlib import Path

# 设置项目路径
project_root = Path(__file__).parent.parent
os.chdir(project_root)
sys.path.insert(0, str(project_root))

if __name__ == "__main__":
    print(f"当前工作目录: {os.getcwd()}")
    print(f"项目根目录: {project_root}")
    print("-" * 50)

try:
    from alembic.config import Config
    from alembic import command
    
    # 检查alembic.ini文件是否存在
    alembic_ini_path = project_root / "alembic.ini"
    if not alembic_ini_path.exists():
        print(f"❌ 找不到alembic.ini文件: {alembic_ini_path}")
        sys.exit(1)
    
    # 创建Alembic配置
    alembic_cfg = Config(str(alembic_ini_path))
    
    # 获取迁移消息
    message = input("请输入迁移描述 (默认: auto migration): ").strip()
    if not message:
        message = "auto migration"
    
    print(f"生成迁移文件: {message}")
    
    # 生成迁移文件
    command.revision(alembic_cfg, message=message, autogenerate=True)
    
    print("✅ 迁移文件生成成功!")
    
except ImportError as e:
    print(f"❌ 导入错误: {e}")
    print("请确保已安装alembic: pip install alembic")
    sys.exit(1)
except Exception as e:
    print(f"❌ 生成失败: {e}")
    sys.exit(1)