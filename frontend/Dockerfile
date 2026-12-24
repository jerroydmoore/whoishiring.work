# The production image: the built site, served by Caddy. For local development,
# see development.Dockerfile.
FROM node:24-trixie-slim AS build

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY ./ ./
# Empty: Caddy serves the API from the same address as the site.
RUN VITE_API_URI="" npm run build

FROM caddy:2.8

COPY Caddyfile /etc/caddy/Caddyfile
COPY --from=build /app/dist /srv
