# Reach

Reach is a lightweight app that finds activities around your location.

I'm building it to improve my Python and React/TypeScript skills and to keep practicing Docker.

> Work in progress: PostgreSQL and Caddy run locally. The backend and frontend are next.

## Stack

| Layer | Technologies |
| --- | --- |
| Backend | Python, FastAPI, SQLAlchemy, Alembic |
| Database | PostgreSQL 17 |
| Frontend | React, TypeScript, Vite |
| Map | Leaflet (react-leaflet) |
| Offline | vite-plugin-pwa |
| Data | OpenStreetMap (Overpass API), Open-Meteo |
| Infrastructure | Docker Compose, Caddy, CMake (command shortcuts) |

## Run locally

You need Docker with Docker Compose, CMake 3.16+ and Make.

```bash
cp .env.exemple .env   # then fill in the values
cmake -B build
cmake --build build --target up
curl http://localhost:8080   # Reach OK
```

Other targets: `check`, `down`, `restart`, `restart-api`, `restart-caddy`, `ps`, `logs`, `psql`.

Map data © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors.
