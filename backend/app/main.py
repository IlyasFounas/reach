from fastapi import Depends, FastAPI

from app.routers import activities
from app.security import verify_token

app = FastAPI(dependencies=[Depends(verify_token)])
app.include_router(activities.router)
