# ──────────────────────────────────────────────
#  SkillHub Frontend – Vite build + nginx
# ──────────────────────────────────────────────

# ── Stage 1: build the SPA ─────────────────────
FROM node:20-alpine AS build

WORKDIR /app

COPY package*.json ./

# npm ci keeps the committed lockfile authoritative.
RUN npm ci

COPY . .

# The API and socket origins are baked in at build time by Vite.
ARG VITE_API_URL=http://localhost:8000
ARG VITE_SOCKET_URL=http://localhost:8000
ARG VITE_APP_NAME=SkillHub

ENV VITE_API_URL=$VITE_API_URL
ENV VITE_SOCKET_URL=$VITE_SOCKET_URL
ENV VITE_APP_NAME=$VITE_APP_NAME

RUN npm run build

# ── Stage 2: serve the static output ───────────
FROM nginx:1.27-alpine AS runner

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://localhost/ > /dev/null || exit 1

CMD ["nginx", "-g", "daemon off;"]
