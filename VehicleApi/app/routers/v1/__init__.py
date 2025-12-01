from fastapi import APIRouter

v1_router = APIRouter(prefix="/api/v1", tags=["API v1"])

# Import v1 routers
from . import (
    auth,
    user,
    vehicles,
    roles,
    permissions,
    articles,
    news,
    second_hand,
    maintenance,
    modification,
    brands,
    oss,
    stats
)

# Include v1 routes
v1_router.include_router(auth.router)
v1_router.include_router(user.router)
v1_router.include_router(vehicles.router)
v1_router.include_router(roles.router)
v1_router.include_router(permissions.router)
v1_router.include_router(articles.router)
v1_router.include_router(news.router)
v1_router.include_router(second_hand.router)
v1_router.include_router(maintenance.router)
v1_router.include_router(modification.router)
v1_router.include_router(brands.router)
v1_router.include_router(oss.router)
v1_router.include_router(stats.router)
