#!/usr/bin/env python3
"""
开发环境自动设置脚本
"""
import os
import sys
import time
import subprocess
from pathlib import Path

def run_command(cmd, check=True, shell=True):
    """执行命令"""
    print(f"🔧 执行: {cmd}")
    result = subprocess.run(cmd, shell=shell, check=check, capture_output=True, text=True)
    if result.stdout:
        print(result.stdout)
    if result.stderr and result.returncode != 0:
        print(f"❌ 错误: {result.stderr}")
    return result

def check_requirements():
    """检查环境要求"""
    print("🔍 检查环境要求...")
    
    # 检查Python版本
    if sys.version_info < (3, 9):
        print("❌ Python版本需要3.9+")
        return False
    
    # 检查Docker
    try:
        run_command("docker --version")
        run_command("docker-compose --version")
    except subprocess.CalledProcessError:
        print("❌ 请安装Docker和Docker Compose")
        return False
    
    print("✅ 环境检查通过")
    return True

def setup_project_structure():
    """设置项目目录结构"""
    print("📁 创建项目目录...")
    
    directories = [
        "logs",
        "uploads_dev", 
        "temp",
        "tests/fixtures",
        "docs/api"
    ]
    
    for dir_path in directories:
        Path(dir_path).mkdir(parents=True, exist_ok=True)
        print(f"   ✅ {dir_path}")

def setup_environment():
    """设置环境变量"""
    print("⚙️ 设置环境变量...")
    
    env_file = Path(".env")
    env_dev_file = Path(".env.dev")
    
    if not env_file.exists() and env_dev_file.exists():
        # 复制开发配置
        import shutil
        shutil.copy(env_dev_file, env_file)
        print("   ✅ 复制开发环境配置到 .env")
    elif not env_file.exists():
        # 从示例复制
        env_example = Path(".env.example")
        if env_example.exists():
            import shutil
            shutil.copy(env_example, env_file)
            print("   ✅ 复制示例配置到 .env")

def start_services():
    """启动Docker服务"""
    print("🐳 启动Docker服务...")
    
    # 使用开发环境配置
    compose_file = "docker-compose.dev.yml"
    if Path(compose_file).exists():
        run_command(f"docker-compose -f {compose_file} up -d db redis")
    else:
        run_command("docker-compose up -d db redis")
    
    print("⏳ 等待服务启动...")
    time.sleep(15)
    
    # 检查服务状态
    result = run_command("docker-compose ps", check=False)
    if result.returncode == 0:
        print("✅ Docker服务启动成功")
    else:
        print("❌ Docker服务启动失败")
        return False
    
    return True

def install_dependencies():
    """安装Python依赖"""
    print("📦 安装Python依赖...")
    
    # 检查虚拟环境
    if not os.environ.get('VIRTUAL_ENV'):
        print("⚠️  建议使用虚拟环境")
        print("   python -m venv venv")
        print("   source venv/bin/activate  # Linux/Mac")
        print("   venv\\Scripts\\activate     # Windows")
    
    run_command("pip install -r requirements.txt")
    print("✅ 依赖安装完成")

def setup_database():
    """设置数据库"""
    print("🗄️ 设置数据库...")
    
    # 等待数据库就绪
    print("   等待MySQL启动...")
    time.sleep(10)
    
    # 运行迁移
    try:
        run_command("alembic upgrade head")
        print("   ✅ 数据库迁移完成")
    except subprocess.CalledProcessError:
        print("   ❌ 数据库迁移失败")
        return False
    
    # 初始化数据
    try:
        run_command("python scripts/init_rbac_data.py")
        print("   ✅ 初始数据创建完成")
    except subprocess.CalledProcessError:
        print("   ❌ 初始数据创建失败")
        return False
    
    return True

def verify_setup():
    """验证设置"""
    print("🔍 验证设置...")
    
    # 检查健康状态
    try:
        run_command("python scripts/health_check.py")
        print("✅ 健康检查通过")
    except subprocess.CalledProcessError:
        print("❌ 健康检查失败")
        return False
    
    return True

def main():
    """主函数"""
    print("🚀 Vehicle API 开发环境自动设置")
    print("=" * 50)
    
    # 检查环境
    if not check_requirements():
        sys.exit(1)
    
    # 设置项目结构
    setup_project_structure()
    
    # 设置环境变量
    setup_environment()
    
    # 启动服务
    if not start_services():
        sys.exit(1)
    
    # 安装依赖
    install_dependencies()
    
    # 设置数据库
    if not setup_database():
        sys.exit(1)
    
    # 验证设置
    if not verify_setup():
        print("⚠️  设置可能存在问题，请检查日志")
    
    print("\n" + "=" * 50)
    print("🎉 开发环境设置完成!")
    print("\n📋 下一步:")
    print("   1. 运行 'make dev' 启动开发服务器")
    print("   2. 访问 http://localhost:8000/docs 查看API文档")
    print("   3. 访问 http://localhost:8080 管理数据库 (phpMyAdmin)")
    print("   4. 访问 http://localhost:8081 管理Redis")
    print("\n🛠️  常用命令:")
    print("   make dev          - 启动开发服务器")
    print("   make test         - 运行测试")
    print("   make logs-db      - 查看数据库日志")
    print("   docker-compose ps - 查看服务状态")

if __name__ == "__main__":
    main()