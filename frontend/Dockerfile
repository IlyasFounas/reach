# --- Dev : serveur Vite avec hot reload (utilisé par docker-compose.override.yml)
FROM node:24-alpine AS dev
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0", "--port", "3000"]

# --- Build : fichiers statiques dans /app/dist
FROM dev AS build
RUN npm run build

# --- Prod : Caddy sert les fichiers statiques (SPA)
FROM caddy:2-alpine AS prod
COPY --from=build /app/dist /srv
COPY Caddyfile /etc/caddy/Caddyfile
