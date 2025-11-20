import os
import sys
from pathlib import Path

# 设置项目路径
project_root = Path(__file__).parent.parent
os.chdir(project_root)
sys.path.insert(0, str(project_root))

def check_environment():
    """检查环境和必要文件"""
    print(f"当前工作目录: {os.getcwd()}")
    print(f"项目根目录: {project_root}")
    print("-" * 50)
    
    # 检查alembic.ini文件
    alembic_ini_path = project_root / "alembic.ini"
    if not alembic_ini_path.exists():
        print(f"❌ 找不到alembic.ini文件: {alembic_ini_path}")
        return False
    
    # 检查alembic目录
    alembic_dir = project_root / "alembic"
    if not alembic_dir.exists():
        print(f"❌ 找不到alembic目录: {alembic_dir}")
        return False
    
    # 检查versions目录
    versions_dir = alembic_dir / "versions"
    if not versions_dir.exists():
        print(f"⚠️  创建versions目录: {versions_dir}")
        versions_dir.mkdir(exist_ok=True)
        (versions_dir / ".gitkeep").touch()
    
    # 检查env.py文件
    env_py = alembic_dir / "env.py"
    if not env_py.exists():
        print(f"❌ 找不到env.py文件: {env_py}")
        return False
    
    print("✅ 环境检查通过")
    return True

if __name__ == "__main__":
    if not check_environment():
        sys.exit(1)
    
    try:
        from alembic.config import Config
        from alembic import command
        
        # 创建Alembic配置
        alembic_ini_path = project_root / "alembic.ini"
        alembic_cfg = Config(str(alembic_ini_path))
        
        # 获取迁移消息
        message = input("请输入迁移描述 (默认: auto migration): ").strip()
        if not message:
            message = "auto migration"
        
        print(f"\n生成迁移文件: {message}")
        print("正在分析模型变化...")
        
        # 生成迁移文件
        command.revision(alembic_cfg, message=message, autogenerate=True)
        
        print("✅ 迁移文件生成成功!")
        
        # 显示生成的文件
        versions_dir = project_root / "alembic" / "versions"
        migration_files = list(versions_dir.glob("*.py"))
        if migration_files:
            latest_file = max(migration_files, key=lambda f: f.stat().st_mtime)
            print(f"📄 生成的迁移文件: {latest_file.name}")
        
    except ImportError as e:
        print(f"❌ 导入错误: {e}")
        print("请确保已安装alembic: pip install alembic")
        sys.exit(1)
    except Exception as e:
        print(f"❌ 生成失败: {e}")
        print(f"错误类型: {type(e).__name__}")
        import traceback
        print("详细错误信息:")
        traceback.print_exc()
        sys.exit(1)