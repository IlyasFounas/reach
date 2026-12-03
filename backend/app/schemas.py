from pydantic import BaseModel


class Activity(BaseModel):
    id: str
    name: str | None = None
    category: str
    lat: float
    lon: float
    distance_m: int
    opening_hours: str | None = None
    fee: bool | None = None
    indoor: bool | None = None


class ActivityList(BaseModel):
    count: int
    activities: list[Activity]
