"""
初始化RBAC权限数据
"""
import sys
import os
import asyncio
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload
from app.database import get_async_db
from app.models import Role, Permission, User
from app.core.auth.jwt_handler import jwt_handler

async def init_permissions(db: AsyncSession):
    """初始化权限数据"""
    permissions_data = [
        # 用户管理权限
        {"code": "user:read", "name": "查看用户", "resource": "user", "action": "read"},
        {"code": "user:create", "name": "创建用户", "resource": "user", "action": "create"},
        {"code": "user:update", "name": "更新用户", "resource": "user", "action": "update"},
        {"code": "user:delete", "name": "删除用户", "resource": "user", "action": "delete"},
        {"code": "user:manage", "name": "管理用户", "resource": "user", "action": "manage"},
        
        # 车辆管理权限
        {"code": "vehicle:read", "name": "查看车辆", "resource": "vehicle", "action": "read"},
        {"code": "vehicle:create", "name": "创建车辆", "resource": "vehicle", "action": "create"},
        {"code": "vehicle:update", "name": "更新车辆", "resource": "vehicle", "action": "update"},
        {"code": "vehicle:delete", "name": "删除车辆", "resource": "vehicle", "action": "delete"},
        {"code": "vehicle:manage", "name": "管理车辆", "resource": "vehicle", "action": "manage"},
        
        # 二手车管理权限
        {"code": "secondhand:read", "name": "查看二手车", "resource": "secondhand", "action": "read"},
        {"code": "secondhand:create", "name": "发布二手车", "resource": "secondhand", "action": "create"},
        {"code": "secondhand:update", "name": "更新二手车", "resource": "secondhand", "action": "update"},
        {"code": "secondhand:delete", "name": "删除二手车", "resource": "secondhand", "action": "delete"},
        {"code": "secondhand:manage", "name": "管理二手车", "resource": "secondhand", "action": "manage"},
        
        # 文章管理权限（新闻、维护指南、改装知识）
        {"code": "article:read", "name": "查看文章", "resource": "article", "action": "read"},
        {"code": "article:create", "name": "创建文章", "resource": "article", "action": "create"},
        {"code": "article:update", "name": "更新文章", "resource": "article", "action": "update"},
        {"code": "article:delete", "name": "删除文章", "resource": "article", "action": "delete"},
        {"code": "article:manage", "name": "管理文章", "resource": "article", "action": "manage"},
        
        # 系统管理权限
        {"code": "system:read", "name": "查看系统信息", "resource": "system", "action": "read"},
        {"code": "system:config", "name": "系统配置", "resource": "system", "action": "config"},
        {"code": "system:monitor", "name": "系统监控", "resource": "system", "action": "monitor"},
        {"code": "system:backup", "name": "系统备份", "resource": "system", "action": "backup"},
        
        # 角色权限管理
        {"code": "role:read", "name": "查看角色", "resource": "role", "action": "read"},
        {"code": "role:create", "name": "创建角色", "resource": "role", "action": "create"},
        {"code": "role:update", "name": "更新角色", "resource": "role", "action": "update"},
        {"code": "role:delete", "name": "删除角色", "resource": "role", "action": "delete"},
        {"code": "role:assign", "name": "分配角色", "resource": "role", "action": "assign"},
        
        # 权限管理
        {"code": "permission:read", "name": "查看权限", "resource": "permission", "action": "read"},
        {"code": "permission:create", "name": "创建权限", "resource": "permission", "action": "create"},
        {"code": "permission:update", "name": "更新权限", "resource": "permission", "action": "update"},
        {"code": "permission:delete", "name": "删除权限", "resource": "permission", "action": "delete"},
    ]
    
    for perm_data in permissions_data:
        result = await db.execute(select(Permission).where(Permission.code == perm_data["code"]))
        existing = result.scalar_one_or_none()
        if not existing:
            permission = Permission(**perm_data)
            db.add(permission)
    
    await db.commit()
    print(f"初始化了 {len(permissions_data)} 个权限")

async def init_roles(db: AsyncSession):
    """初始化角色数据"""
    roles_data = [
        {
            "name": "superuser",
            "display_name": "超级管理员",
            "description": "拥有所有权限的超级管理员",
            "is_system": True,
            "permissions": []  # 将获取所有权限
        },
        {
            "name": "admin",
            "display_name": "管理员",
            "description": "系统管理员，拥有大部分管理权限",
            "is_system": True,
            "permissions": [
                "user:read", "user:create", "user:update", "user:manage",
                "vehicle:read", "vehicle:create", "vehicle:update", "vehicle:delete", "vehicle:manage",
                "secondhand:read", "secondhand:manage",
                "article:read", "article:create", "article:update", "article:delete", "article:manage",
                "system:read", "system:monitor",
                "role:read", "role:assign"
            ]
        },
        {
            "name": "editor",
            "display_name": "编辑员",
            "description": "内容编辑员，可以管理内容相关功能",
            "is_system": False,
            "permissions": [
                "vehicle:read", "vehicle:create", "vehicle:update",
                "secondhand:read", "secondhand:create", "secondhand:update",
                "article:read", "article:create", "article:update"
            ]
        },
        {
            "name": "user",
            "display_name": "普通用户",
            "description": "普通用户，拥有基本的查看和个人操作权限",
            "is_system": True,
            "permissions": [
                "vehicle:read",
                "secondhand:read", "secondhand:create", "secondhand:update",
                "article:read"
            ]
        }
    ]
    
    # 获取所有权限
    result = await db.execute(select(Permission))
    all_permissions = list(result.scalars().all())
    permission_map = {perm.code: perm for perm in all_permissions}
    
    for role_data in roles_data:
        result = await db.execute(select(Role).where(Role.name == role_data["name"]))
        existing = result.scalar_one_or_none()
        if not existing:
            # 创建角色
            role = Role(
                name=role_data["name"],
                display_name=role_data["display_name"],
                description=role_data["description"],
                is_system=role_data["is_system"]
            )
            
            # 分配权限
            if role_data["name"] == "superuser":
                # 超级管理员拥有所有权限
                role.permissions = all_permissions
            else:
                # 其他角色按配置分配权限
                role_permissions = []
                for perm_code in role_data["permissions"]:
                    if perm_code in permission_map:
                        role_permissions.append(permission_map[perm_code])
                role.permissions = role_permissions
            
            db.add(role)
    
    await db.commit()
    print(f"初始化了 {len(roles_data)} 个角色")

async def init_users_for_roles(db: AsyncSession):
    """为每个角色创建测试用户"""
    users_data = [
        {
            "username": "superuser",
            "email": "superuser@vehicle.com",
            "password": "super123456",
            "role": "superuser"
        },
        {
            "username": "admin",
            "email": "admin@vehicle.com", 
            "password": "admin123456",
            "role": "admin"
        },
        {
            "username": "editor",
            "email": "editor@vehicle.com",
            "password": "editor123456", 
            "role": "editor"
        },
        {
            "username": "testuser",
            "email": "user@vehicle.com",
            "password": "user123456",
            "role": "user"
        }
    ]
    
    # 获取所有角色
    result = await db.execute(select(Role).options(selectinload(Role.permissions)))
    roles = list(result.scalars().all())
    role_map = {role.name: role for role in roles}
    
    for user_data in users_data:
        # 检查用户是否已存在
        result = await db.execute(select(User).where(User.username == user_data["username"]))
        existing_user = result.scalar_one_or_none()
        if existing_user:
            print(f"用户 {user_data['username']} 已存在")
            continue
        
        # 创建用户
        hashed_password = jwt_handler.get_password_hash(user_data["password"])
        user = User(
            username=user_data["username"],
            email=user_data["email"],
            password_hash=hashed_password,
            is_active=True,
            is_verified=True
        )
        
        # 分配角色
        if user_data["role"] in role_map:
            user.roles = [role_map[user_data["role"]]]
        
        db.add(user)
        print(f"创建用户: {user_data['username']} / {user_data['password']} (角色: {user_data['role']})")
    
    await db.commit()
    print(f"初始化了 {len(users_data)} 个测试用户")

async def init_rbac_data():
    """主函数"""
    print("开始初始化RBAC权限数据...")
    
    async for db in get_async_db():
        try:
            # 初始化权限
            await init_permissions(db)
            
            # 初始化角色
            await init_roles(db)
            
            # 初始化用户
            await init_users_for_roles(db)
            
            print("\nRBAC权限数据初始化完成！")
            print("\n测试用户账号:")
            print("超级管理员: superuser / super123456")
            print("管理员: admin / admin123456") 
            print("编辑员: editor / editor123456")
            print("普通用户: testuser / user123456")
            
        except Exception as e:
            print(f"初始化失败: {str(e)}")
            await db.rollback()
            raise
        finally:
            break

if __name__ == "__main__":
    asyncio.run(init_rbac_data())