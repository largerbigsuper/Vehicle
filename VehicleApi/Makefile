# Vehicle API Makefile
# 提供常用的开发和部署命令

.PHONY: help install dev test lint format clean build deploy health backup

# 默认目标
help:
	@echo "🚗 Vehicle API 开发工具"
	@echo ""
	@echo "🚀 开发命令:"
	@echo "  setup-dev   设置本地开发环境（Docker服务+本地应用）"
	@echo "  install     安装Python依赖"
	@echo "  dev         启动开发服务器"
	@echo "  test        运行测试"
	@echo "  lint        代码检查"
	@echo "  format      代码格式化"
	@echo ""
	@echo "🚀 部署命令:"
	@echo "  build       构建Docker镜像"
	@echo "  deploy      部署到生产环境"
	@echo ""
	@echo "🛠️ 运维命令:"
	@echo "  health      健康检查"
	@echo "  backup      数据备份"
	@echo "  logs        查看日志"
	@echo "  clean       清理临时文件"

# 本地开发环境设置
setup-dev:
	@echo "🚀 设置本地开发环境..."
	python scripts/dev_setup.py

# 简单设置 (仅Docker服务)
setup-services:
	@echo "🐳 启动基础服务..."
	docker-compose -f docker-compose.dev.yml up -d db redis
	@echo "⏳ 等待服务启动..."
	sleep 15
	@echo "💾 初始化数据库..."
	alembic upgrade head
	python scripts/init_rbac_data.py
	@echo "✅ 开发环境设置完成"

# 安装依赖
install:
	@echo "📦 安装Python依赖..."
	pip install -r requirements.txt
	@echo "✅ 依赖安装完成"

# 开发环境
dev:
	@echo "🚀 启动开发服务器..."
	@echo "📋 测试应用导入..."
	python test_startup.py
	@echo "🌐 启动服务器..."
	uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

# 运行测试
test:
	@echo "🧪 运行测试..."
	pytest tests/ -v --cov=app --cov-report=html
	@echo "📊 测试报告: htmlcov/index.html"

# 代码检查
lint:
	@echo "🔍 代码检查..."
	flake8 app/ tests/
	mypy app/
	@echo "✅ 代码检查完成"

# 代码格式化
format:
	@echo "🎨 格式化代码..."
	black app/ tests/
	isort app/ tests/
	@echo "✅ 代码格式化完成"

# 清理临时文件
clean:
	@echo "🧹 清理临时文件..."
	find . -type f -name "*.pyc" -delete
	find . -type d -name "__pycache__" -delete
	find . -type d -name "*.egg-info" -exec rm -rf {} +
	rm -rf .pytest_cache/
	rm -rf htmlcov/
	rm -rf dist/
	rm -rf build/
	@echo "✅ 清理完成"

# 构建Docker镜像
build:
	@echo "🐳 构建Docker镜像..."
	docker build -t vehicle-api:latest .
	@echo "✅ 镜像构建完成"

# 部署到生产环境
deploy:
	@echo "🚀 部署到生产环境..."
	docker-compose -f docker-compose.prod.yml up -d
	@echo "✅ 部署完成"

# 健康检查
health:
	@echo "🔍 执行健康检查..."
	python scripts/health_check.py

# 数据备份
backup:
	@echo "💾 执行数据备份..."
	./scripts/backup.sh daily

# 查看日志
logs:
	@echo "📝 查看应用日志..."
	docker-compose logs -f api

# 查看数据库日志
logs-db:
	@echo "📝 查看MySQL日志..."
	docker-compose logs -f db

# 数据库迁移
migrate:
	@echo "🗄️ 执行数据库迁移..."
	alembic upgrade head

# 初始化数据
init-data:
	@echo "🌱 初始化基础数据..."
	python scripts/init_rbac_data.py

# 性能测试
benchmark:
	@echo "⚡ 执行性能测试..."
	wrk -t12 -c400 -d30s http://localhost:8000/health

# 安全扫描
security:
	@echo "🔒 执行安全扫描..."
	bandit -r app/
	safety check

# 生成API文档
docs:
	@echo "📚 生成API文档..."
	@echo "Swagger UI: http://localhost:8000/docs"
	@echo "ReDoc: http://localhost:8000/redoc"

# 监控
monitor:
	@echo "📊 启动监控面板..."
	@echo "访问 http://localhost:3000 查看Grafana面板"

# 完整的CI/CD流程
ci: clean lint test security
	@echo "✅ CI检查完成"

# 传统开发环境设置
setup: install migrate init-data
	@echo "🎉 开发环境设置完成"
	@echo "运行 'make dev' 启动开发服务器"