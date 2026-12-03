from typing import Annotated

from fastapi import APIRouter, Query

from app.schemas import ActivityList
# from app.services.activities import ActivityService

router = APIRouter(prefix="/activities", tags=["activities"])


@router.get("")
def list_activities(
    lat: Annotated[float, Query(ge=-90, le=90)],
    lon: Annotated[float, Query(ge=-180, le=180)],
    # service: Annotated[ActivityService, Depends()],
    radius: Annotated[int, Query(ge=100, le=50000)] = 2000,
) -> ActivityList:
    return ActivityList(count=0, activities=[])