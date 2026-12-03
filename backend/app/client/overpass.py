import httpx
from app.schemas import Activity
URL = "https://overpass-api.de/api/interpreter"

def to_activity(element: dict) -> Activity:
    tags = element.get("tags", {})
    position = element.get("center", element)
    category = tags.get("tourism") or tags.get("historic") or tags.get("leisure") or tags.get("natural")
    return Activity(
        id=f"{element['type']}/{element['id']}",
        name=tags.get("name"),
        category=category,
        lat=position["lat"],
        lon=position["lon"],
        distance_m=0,
        opening_hours=tags.get("opening_hours"),
    )

def GetActivities(lat: float, lon: float, radius: int) -> list[Activity]:
    query = f"""
[out:json][timeout:60];
(
  nwr["tourism"~"^(attraction|museum|viewpoint|gallery)$"](around:{radius},{lat},{lon});
  nwr["historic"](around:{radius},{lat},{lon});
  nwr["leisure"="park"](around:{radius},{lat},{lon});
  nwr["natural"="beach"](around:{radius},{lat},{lon});
);
out center;
"""
    response = httpx.post(URL, data={"data": query}, headers={"User-Agent": "travel-app/0.1"}, timeout=200)
    response.raise_for_status()    
    data = response.json()
    if "remark" in data:
        raise httpx.HTTPError(data["remark"])
    return [to_activity(element) for element in data["elements"]]