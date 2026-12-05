import os
import secrets
from typing import Annotated

from fastapi import Header, HTTPException

# Fails at startup if the token is missing: better than an open API.
API_TOKEN = os.environ["API_TOKEN"]


def verify_token(x_api_token: Annotated[str | None, Header()] = None) -> None:
    # compare_digest: constant time, no timing attack on the token
    if x_api_token is None or not secrets.compare_digest(x_api_token, API_TOKEN):
        raise HTTPException(status_code=401, detail="Invalid or missing token")
