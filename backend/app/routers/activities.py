import httpx

from typing import Annotated

from fastapi import APIRouter, HTTPException, Query

from app.schemas import ActivityList

from app.client import overpass

# from app.services.activities import ActivityService

router = APIRouter(prefix="/activities", tags=["activities"])


@router.get("")
def list_activities(
    lat: Annotated[float, Query(ge=-90, le=90)],
    lon: Annotated[float, Query(ge=-180, le=180)],
    # service: Annotated[ActivityService, Depends()],
    radius: Annotated[int, Query(ge=100, le=50000)] = 2000,
) -> ActivityList:
    try:
        activities = overpass.GetActivities(lat, lon, radius)
    except httpx.HTTPError:
        raise HTTPException(status_code=504, detail="Overpass does not respond")
    return ActivityList(count=len(activities), activities=activities)